package pair

import (
	"os"
	"path/filepath"
	"testing"

	"golang.org/x/image/bmp"

	"plusboard/src/internal/certs"
	"plusboard/src/internal/config"
)

func TestPairKeepsNoCopyOfTheKey(t *testing.T) {
	dir := t.TempDir()
	if err := certs.Init(dir); err != nil {
		t.Fatal(err)
	}
	cfg := config.Default()
	cfg.TLS.CA = filepath.Join(dir, "ca.pem")
	out := t.TempDir()
	image, file := filepath.Join(out, "qr.bmp"), filepath.Join(out, "pc.p12")

	if err := (Command{}).Run(cfg, []string{"--bitmap", image}); err == nil {
		t.Error("made a code with encryption off")
	}
	cfg.TLS.Enabled = true
	if err := (Command{}).Run(cfg, []string{"--bitmap", image, "--size", "312"}); err != nil {
		t.Fatal(err)
	}
	f, err := os.Open(image)
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	img, err := bmp.Decode(f)
	if err != nil {
		t.Fatal(err)
	}
	// Three pixels for each module, or phones cannot read it in the installer.
	if w := img.Bounds().Dx(); w > 312 || w < 280 {
		t.Errorf("the code is %d pixels wide", w)
	}
	if err := (Command{}).Run(cfg, []string{"--file", file}); err != nil {
		t.Fatal(err)
	}
	if err := certs.ImportPeer(t.TempDir(), "pc", file); err != nil {
		t.Error(err)
	}
	if files, _ := os.ReadDir(dir); len(files) != 2 {
		t.Errorf("certs has %v, want only the CA", files)
	}
}
