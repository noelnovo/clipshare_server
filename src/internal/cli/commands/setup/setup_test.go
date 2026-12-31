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
	files, err := os.ReadDir(filepath.Join(dir, "certs"))
	if err != nil || len(files) != 4 {
		t.Errorf("certs has %v (%v), want only the CA and this device", files, err)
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

func setup(t *testing.T, args ...string) *config.Config {
	t.Helper()
	if err := (Command{}).Run(args); err != nil {
		t.Fatal(err)
	}
	cfg, err := config.Load()
	if err != nil {
		t.Fatal(err)
	}
	return cfg
}

func TestSetupWithoutEncryption(t *testing.T) {
	dir := newHome(t)
	cfg := setup(t, "--tls=false", "--wifi-direct=false")
	if cfg.TLS.Enabled || cfg.WiFiDirect.Enabled {
		t.Errorf("TLS %v, Wi-Fi Direct %v, want both off", cfg.TLS.Enabled, cfg.WiFiDirect.Enabled)
	}
	if _, err := os.Stat(filepath.Join(dir, "certs")); !os.IsNotExist(err) {
		t.Errorf("certificates were created: %v", err)
	}
}

func TestSetupChangesOnlyWhatIsGiven(t *testing.T) {
	dir := newHome(t)
	setup(t, "--tls=false", "--wifi-direct=false")
	cfg, _ := config.Load()
	cfg.Token = "mine"
	if err := cfg.Save(); err != nil {
		t.Fatal(err)
	}
	cfg = setup(t, "--tls=true", "--wifi-direct=true", "--peer", "192.168.1.20")
	cfg = setup(t, "--peer", "192.168.1.20")
	if !cfg.TLS.Enabled || cfg.TLS.VerifyHostname || !cfg.WiFiDirect.Enabled || cfg.Token != "mine" {
		t.Errorf("unexpected config %+v", cfg)
	}
	if len(cfg.Peers) != 1 || cfg.Peers[0] != "192.168.1.20" {
		t.Errorf("peers = %q", cfg.Peers)
	}
	server := read(t, filepath.Join(dir, "certs", "server.pem"))
	setup(t, "--tls=true")
	if !bytes.Equal(server, read(t, filepath.Join(dir, "certs", "server.pem"))) {
		t.Error("the certificate was replaced")
	}
}

func TestSetupRefusesWhatCannotWork(t *testing.T) {
	for _, args := range [][]string{
		{"--tls=false", "--wifi-direct=true"},
		{"--peer", "two words"},
		{"--peer-cert", "x.p12"},
		{"--peer", "pc", "--peer-cert", "missing.p12"},
		{"extra"},
	} {
		newHome(t)
		if err := (Command{}).Run(args); err == nil {
			t.Errorf("setup %q did not fail", args)
		}
		if _, err := os.Stat(config.Path()); !os.IsNotExist(err) {
			t.Errorf("setup %q wrote a config", args)
		}
	}
}
