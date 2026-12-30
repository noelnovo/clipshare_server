// Package setup implements the `plusboard setup` subcommand, which the Windows
// installer runs so that a new install is ready to pair with a phone.
package setup

import (
	"fmt"
	"os"
	"path/filepath"

	qrcode "github.com/skip2/go-qrcode"

	"plusboard/src/internal/certs"
	"plusboard/src/internal/config"
)

// phoneName names the client certificate made for the first phone. The app and
// the documentation tell users to open android-client.png.
const phoneName = "android-client"

// Command creates the first configuration, with encryption on.
type Command struct{}

// Run keeps an existing configuration. Otherwise it creates the certificates
// and writes the configuration last, so that a failed setup can run again.
func (Command) Run([]string) error {
	path := config.Path()
	if _, err := os.Stat(path); err == nil {
		fmt.Printf("kept the configuration in %s\n", path)
		return nil
	} else if !os.IsNotExist(err) {
		return err
	}

	cfg := config.Default()
	certDir := filepath.Dir(cfg.TLS.CA)
	logDir := filepath.Join(filepath.Dir(path), "logs")
	if err := os.MkdirAll(logDir, 0o700); err != nil {
		return err
	}
	if err := createCertificates(certDir, cfg.DeviceName); err != nil {
		return fmt.Errorf("create certificates: %w", err)
	}

	cfg.TLS.Enabled = true
	// The address of the PC changes between networks and in Wi-Fi Direct.
	cfg.TLS.VerifyHostname = false
	cfg.Log.File = filepath.Join(logDir, "plusboard.log")
	if err := cfg.Save(); err != nil {
		return err
	}
	fmt.Printf("wrote %s\n", path)
	return nil
}

// createCertificates makes the identity of this device and that of a phone, as
// a QR image and as a file. An existing CA is kept, so paired phones still work.
func createCertificates(dir, deviceName string) error {
	if _, err := os.Stat(filepath.Join(dir, certs.CaCertFile)); os.IsNotExist(err) {
		if err := certs.Init(dir); err != nil {
			return err
		}
	} else if err != nil {
		return err
	}
	if deviceName == "" {
		deviceName = "desktop"
	}
	if err := certs.Issue(dir, deviceName, "server", nil); err != nil {
		return err
	}
	if err := certs.Issue(dir, phoneName, "client", nil); err != nil {
		return err
	}
	content, err := certs.QrContent(dir, phoneName, "client")
	if err != nil {
		return err
	}
	if err := qrcode.WriteFile(content, qrcode.Low, 512, filepath.Join(dir, phoneName+".png")); err != nil {
		return err
	}
	return certs.ExportP12(dir, phoneName, "client", filepath.Join(dir, phoneName+".p12"))
}
