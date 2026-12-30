package setup

import (
	"bytes"
	"os"
	"path/filepath"
	"testing"

	"plusboard/src/internal/config"
)

func newHome(t *testing.T) string {
	t.Helper()
	dir := filepath.Join(t.TempDir(), "with space", "plusboard")
	t.Setenv("PLUSBOARD_CONFIG", filepath.Join(dir, "config.toml"))
	return dir
}

func read(t *testing.T, path string) []byte {
	t.Helper()
	data, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	return data
}

func TestSetupMakesAnEncryptedInstall(t *testing.T) {
	dir := newHome(t)
	if err := (Command{}).Run(nil); err != nil {
		t.Fatal(err)
	}
	cfg, err := config.Load()
	if err != nil {
		t.Fatal(err)
	}
	if !cfg.TLS.Enabled || cfg.TLS.VerifyHostname {
		t.Errorf("TLS = %+v, want enabled without hostname check", cfg.TLS)
	}
	if want := filepath.Join(dir, "logs", "plusboard.log"); cfg.Log.File != want {
		t.Errorf("log file = %q, want %q", cfg.Log.File, want)
	}
	for _, path := range []string{cfg.TLS.CA, cfg.TLS.Cert, cfg.TLS.Key} {
		read(t, path)
	}
	for _, name := range []string{"android-client.png", "android-client.p12"} {
		if len(read(t, filepath.Join(dir, "certs", name))) == 0 {
			t.Errorf("%s is empty", name)
		}
	}
}

func TestSetupKeepsAnExistingConfig(t *testing.T) {
	dir := newHome(t)
	if err := os.MkdirAll(dir, 0o700); err != nil {
		t.Fatal(err)
	}
	mine := []byte("token = \"mine\"\n")
	if err := os.WriteFile(config.Path(), mine, 0o600); err != nil {
		t.Fatal(err)
	}
	if err := (Command{}).Run(nil); err != nil {
		t.Fatal(err)
	}
	if got := read(t, config.Path()); !bytes.Equal(got, mine) {
		t.Errorf("config changed to %q", got)
	}
	if _, err := os.Stat(filepath.Join(dir, "certs")); !os.IsNotExist(err) {
		t.Errorf("certificates were created for an existing install: %v", err)
	}
}

func TestSetupKeepsTheCAOfPairedPhones(t *testing.T) {
	dir := newHome(t)
	if err := (Command{}).Run(nil); err != nil {
		t.Fatal(err)
	}
	ca := read(t, filepath.Join(dir, "certs", "ca.pem"))
	if err := os.Remove(config.Path()); err != nil {
		t.Fatal(err)
	}
	if err := (Command{}).Run(nil); err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(ca, read(t, filepath.Join(dir, "certs", "ca.pem"))) {
		t.Error("the CA was replaced")
	}
}
