package config_test

import (
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"

	"plusboard/src/internal/config"
)

func legacyHome(t *testing.T) (old, dir string) {
	t.Helper()
	root := t.TempDir()
	t.Setenv("PLUSBOARD_CONFIG", "")
	t.Setenv("HOME", root)
	t.Setenv("APPDATA", root)
	base := filepath.Join(root, ".config")
	if runtime.GOOS == "windows" {
		base = root
	}
	return filepath.Join(base, "clipshare"), filepath.Join(base, "plusboard")
}

func TestMigrateLegacyMovesConfigAndCertificates(t *testing.T) {
	old, dir := legacyHome(t)
	if err := os.MkdirAll(filepath.Join(old, "certs"), 0o700); err != nil {
		t.Fatal(err)
	}
	cert := filepath.Join(old, "certs", "server.pem")
	if err := os.WriteFile(cert, []byte("cert"), 0o600); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(old, "config.toml"), []byte("[tls]\nenabled = true\ncert = '"+cert+"'\n"), 0o600); err != nil {
		t.Fatal(err)
	}

	if err := config.MigrateLegacy(); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(old); !os.IsNotExist(err) {
		t.Fatalf("old directory still exists: %v", err)
	}
	if _, err := os.Stat(filepath.Join(dir, "certs", "server.pem")); err != nil {
		t.Fatal(err)
	}
	data, err := os.ReadFile(filepath.Join(dir, "config.toml"))
	if err != nil {
		t.Fatal(err)
	}
	if strings.Contains(string(data), "clipshare") {
		t.Fatalf("config still points to the old directory:\n%s", data)
	}
	cfg, err := config.Load()
	if err != nil {
		t.Fatal(err)
	}
	if !cfg.TLS.Enabled {
		t.Fatal("TLS setting was lost")
	}
}

func TestMigrateLegacyKeepsExistingConfig(t *testing.T) {
	old, dir := legacyHome(t)
	for _, d := range []string{old, dir} {
		if err := os.MkdirAll(d, 0o700); err != nil {
			t.Fatal(err)
		}
	}
	if err := config.MigrateLegacy(); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(old); err != nil {
		t.Fatalf("old directory was touched: %v", err)
	}
}
