// Package daemon implements the `plusboard daemon` subcommand.
package daemon

import (
	"context"
	"os/signal"
	"syscall"

	"plusboard/src/internal/cli/app"
	"plusboard/src/internal/config"
	"plusboard/src/internal/version"
)

// Command runs the persistent server + clipboard watcher.
type Command struct{}

func (Command) Run(cfg *config.Config, args []string) error {
	noWatch := len(args) >= 1 && args[0] == "--no-watch"
	a, err := app.New(cfg, version.Version)
	if err != nil {
		return err
	}
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()
	return a.Run(ctx, app.RunOptions{NoWatch: noWatch})
}
