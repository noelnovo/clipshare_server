// Package setup implements the `plusboard setup` subcommand, which the Windows
// installer runs so that a new install is ready to use.
package setup

import (
	"errors"
	"flag"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"slices"

	"plusboard/src/internal/certs"
	"plusboard/src/internal/config"
)

var validPeer = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._-]*(:[0-9]{1,5})?$`)

// Command creates the first configuration, or changes what its options say.
type Command struct{}

// Run without options keeps an existing configuration. The configuration is
// written last, so that a failed setup can run again.
func (Command) Run(args []string) error {
	fs := flag.NewFlagSet("setup", flag.ContinueOnError)
	useTLS := fs.Bool("tls", true, "encrypt what is copied")
	wifiDirect := fs.Bool("wifi-direct", true, "let phones connect without a router")
	peer := fs.String("peer", "", "address of another computer to connect to")
	peerCert := fs.String("peer-cert", "", "file made there with: plusboard pair --file")
	if err := fs.Parse(args); err != nil {
		return err
	}
	if fs.NArg() > 0 {
		return fmt.Errorf("unexpected argument %q", fs.Arg(0))
	}
	given := map[string]bool{}
	fs.Visit(func(f *flag.Flag) { given[f.Name] = true })

	path := config.Path()
	old, err := os.ReadFile(path)
	exists := err == nil
	if err != nil && !os.IsNotExist(err) {
		return err
	}
	if exists && len(given) == 0 {
		fmt.Printf("kept the configuration in %s\n", path)
		return nil
	}

	cfg := config.Default()
	if exists {
		if cfg, err = config.Load(); err != nil {
			return err
		}
	} else {
		logDir := filepath.Join(filepath.Dir(path), "logs")
		if err := os.MkdirAll(logDir, 0o700); err != nil {
			return err
		}
		cfg.Log.File = filepath.Join(logDir, "plusboard.log")
	}

	hadTLS := exists && cfg.TLS.Enabled
	if given["tls"] || !exists {
		cfg.TLS.Enabled = *useTLS
	}
	if given["wifi-direct"] {
		cfg.WiFiDirect.Enabled = *wifiDirect
	}
	if given["wifi-direct"] && *wifiDirect && !cfg.TLS.Enabled {
		return errors.New("Wi-Fi Direct needs encryption: use --tls=true too")
	}
	if *peer != "" && !validPeer.MatchString(*peer) {
		return fmt.Errorf("%q is not the name or address of a computer", *peer)
	}
	if *peerCert != "" && (*peer == "" || !cfg.TLS.Enabled) {
		return errors.New("--peer-cert needs --peer, and encryption on")
	}

	certDir := filepath.Dir(cfg.TLS.CA)
	if cfg.TLS.Enabled {
		if !hadTLS {
			// The address of the PC changes between networks and in Wi-Fi Direct.
			cfg.TLS.VerifyHostname = false
		}
		// A CA made somewhere else has no key here, and cannot issue anything.
		if !hadTLS || isFile(filepath.Join(certDir, certs.CaKeyFile)) {
			if err := createCertificates(certDir, cfg.DeviceName); err != nil {
				return fmt.Errorf("create certificates: %w", err)
			}
		}
	}
	if *peerCert != "" {
		if err := certs.ImportPeer(certDir, *peer, *peerCert); err != nil {
			return err
		}
	}
	if *peer != "" && !slices.Contains(cfg.Peers, *peer) {
		cfg.Peers = append(cfg.Peers, *peer)
	}

	if exists {
		// Saving drops the comments of the user.
		if err := os.WriteFile(path+".bak", old, 0o600); err != nil {
			return err
		}
	}
	if err := cfg.Save(); err != nil {
		return err
	}
	fmt.Printf("wrote %s\n", path)
	return nil
}

func isFile(path string) bool {
	info, err := os.Stat(path)
	return err == nil && info.Mode().IsRegular()
}

// createCertificates makes what is missing: the CA and the identity of this
// device. What exists is kept, so paired devices still work. Other devices get
// theirs with `plusboard pair`, which leaves no copy of their keys here.
func createCertificates(dir, deviceName string) error {
	if !isFile(filepath.Join(dir, certs.CaCertFile)) {
		if err := certs.Init(dir); err != nil {
			return err
		}
	}
	if deviceName == "" {
		deviceName = "desktop"
	}
	if isFile(filepath.Join(dir, certs.CertFile(deviceName, "server"))) &&
		isFile(filepath.Join(dir, certs.KeyFile(deviceName, "server"))) {
		return nil
	}
	return certs.Issue(dir, deviceName, "server", nil)
}
