package cli

import (
	"fmt"
	"os"

	"plusboard/src/internal/cli/commands"
	"plusboard/src/internal/config"
	"plusboard/src/internal/version"
)

// Main dispatches the plusboard command line and returns the process exit code.
func Main(args []string) int {
	if len(args) < 1 {
		usage()
		return 0
	}

	if err := config.MigrateLegacy(); err != nil {
		fmt.Fprintln(os.Stderr, "error:", err)
		return 1
	}

	if args[0] == "--version" || args[0] == "-v" || args[0] == "version" {
		printVersion()
		return 0
	}

	cmd, ok := commands.Registry[args[0]]
	if !ok {
		usage()
		return 0
	}

	if err := cmd.Run(args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "error:", err)
		return 1
	}
	return 0
}

func printVersion() {
	fmt.Println(version.Version)
}

func usage() {
	fmt.Fprintf(os.Stderr, `plusboard %s - LAN clipboard sharing daemon

Usage:
  plusboard version              print the current version
  plusboard --version, -v        print the current version
  plusboard daemon [--no-watch]  run server + clipboard watcher (foreground).
                                 --no-watch: never broadcast the local clipboard;
                                 only receive and write remote content.
  plusboard send [<text>]        push text (or your clipboard) to peers.
                                 [--oneshot]: run as transient one-shot server,
                                 independent from daemon
	plusboard watch [--timeout <dur>]  temporarily listen (max 120s) and write
                                 the first incoming push to the local
                                 clipboard, then exit
  
  plusboard status               show daemon status + connected clients
  plusboard config --init        write default config to %s
  plusboard setup                create the first config, with TLS on. An existing
                                 config only changes where you give an option:
                                 --tls=true|false, --wifi-direct=true|false,
                                 --peer <address>: connect to another computer,
                                 --peer-cert <file>: made there with pair --file
  plusboard pair                 show a QR code that connects a phone with TLS.
                                 --file <file.p12>: write a file instead, for
                                 another computer. No copy of the key is kept
  plusboard cert                 manage the mTLS private CA and certificates
                                 (init / issue / export / qr / list)
`, version.Version, config.Path())
}
