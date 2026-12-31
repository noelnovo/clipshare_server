// Package pair implements the `plusboard pair` subcommand, which lets one more
// device connect with TLS.
package pair

import (
	"errors"
	"flag"
	"fmt"
	"image"
	"image/color"
	"os"
	"path/filepath"

	qrcode "github.com/skip2/go-qrcode"
	"golang.org/x/image/bmp"

	"plusboard/src/internal/certs"
	"plusboard/src/internal/config"
)

// Command makes the identity of a new device and shows it as a QR code, or
// writes it to a file. It is not stored on this computer.
type Command struct{}

func (Command) Run(cfg *config.Config, args []string) error {
	fs := flag.NewFlagSet("pair", flag.ContinueOnError)
	file := fs.String("file", "", "write a .p12 file, for another computer")
	bitmap := fs.String("bitmap", "", "write the QR code as a .bmp image, for the Windows installer")
	size := fs.Int("size", 300, "largest side of the image, in pixels")
	if err := fs.Parse(args); err != nil {
		return err
	}
	if !cfg.TLS.Enabled {
		return errors.New("encryption is off, so no code is needed. To turn it on: plusboard setup --tls=true")
	}
	dir := filepath.Dir(cfg.TLS.CA)

	if *file != "" {
		if err := certs.NewP12(dir, "computer", *file); err != nil {
			return err
		}
		fmt.Printf("wrote %s\nIt holds a private key. Delete it when the other device has it.\n", *file)
		return nil
	}

	content, err := certs.NewQr(dir, "phone")
	if err != nil {
		return err
	}
	code, err := qrcode.New(content, qrcode.Low)
	if err != nil {
		return err
	}
	if *bitmap != "" {
		return writeBitmap(code, *bitmap, *size)
	}
	fmt.Println(code.ToSmallString(false))
	fmt.Println("Scan it with Plusboard on the phone. It holds a private key, so do not share a picture of it.")
	return nil
}

// writeBitmap draws the code without a margin, as large as fits in size.
func writeBitmap(code *qrcode.QRCode, path string, size int) error {
	code.DisableBorder = true
	modules := code.Bitmap()
	scale := size / len(modules)
	if scale < 1 {
		return fmt.Errorf("a QR code of %d pixels cannot be read", size)
	}
	side := scale * len(modules)
	img := image.NewPaletted(image.Rect(0, 0, side, side), color.Palette{color.White, color.Black})
	for y := range side {
		for x := range side {
			if modules[y/scale][x/scale] {
				img.SetColorIndex(x, y, 1)
			}
		}
	}
	f, err := os.OpenFile(path, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o600)
	if err != nil {
		return err
	}
	if err := bmp.Encode(f, img); err != nil {
		f.Close()
		return err
	}
	return f.Close()
}
