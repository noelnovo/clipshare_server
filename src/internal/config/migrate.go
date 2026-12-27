package config

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

// legacyDir is the directory name used while the application was called ClipShare.
const legacyDir = "clipshare"

// MigrateLegacy moves the ClipShare configuration directory, including its
// certificates, to the current location. It does nothing when a custom path is
// set, when the new directory exists or when there is nothing to move.
func MigrateLegacy() error {
	if os.Getenv("PLUSBOARD_CONFIG") != "" {
		return nil
	}
	dir := filepath.Dir(Path())
	old := filepath.Join(filepath.Dir(dir), legacyDir)
	if _, err := os.Stat(dir); !os.IsNotExist(err) {
		return err
	}
	if _, err := os.Stat(old); err != nil {
		if os.IsNotExist(err) {
			return nil
		}
		return err
	}
	if err := os.Rename(old, dir); err != nil {
		return fmt.Errorf("move configuration from %s to %s (stop ClipShare first): %w", old, dir, err)
	}

	// The configuration may hold absolute paths to certificates and the log.
	file := filepath.Join(dir, "config.toml")
	data, err := os.ReadFile(file)
	if os.IsNotExist(err) {
		return nil
	}
	if err != nil {
		return err
	}
	escape := func(p string) string { return strings.ReplaceAll(p, `\`, `\\`) }
	text := strings.NewReplacer(
		escape(old), escape(dir),
		old, dir,
		filepath.ToSlash(old), filepath.ToSlash(dir),
	).Replace(string(data))
	if text == string(data) {
		return nil
	}
	return os.WriteFile(file, []byte(text), 0o600)
}
