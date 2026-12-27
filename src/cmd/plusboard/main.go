package main

import (
	"os"

	"plusboard/src/internal/cli"
	"plusboard/src/internal/log"
)

func main() {
	log.Default()
	os.Exit(cli.Main(os.Args[1:]))
}
