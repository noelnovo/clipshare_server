package commands

import (
	"plusboard/src/internal/cli/commands/cert"
	"plusboard/src/internal/cli/commands/configcmd"
	"plusboard/src/internal/cli/commands/daemon"
	"plusboard/src/internal/cli/commands/pair"
	"plusboard/src/internal/cli/commands/send"
	"plusboard/src/internal/cli/commands/setup"
	"plusboard/src/internal/cli/commands/status"
	"plusboard/src/internal/cli/commands/watch"
	"plusboard/src/internal/config"
	"plusboard/src/internal/log"
)

// Command is a CLI subcommand that does not need a loaded config.
type Command interface {
	Run(args []string) error
}

// ConfigCommand is a CLI subcommand that needs a loaded config.
type ConfigCommand interface {
	Run(cfg *config.Config, args []string) error
}

// withConfig wraps a ConfigCommand so config.Load() happens once and logging
// is set up before the subcommand runs.
func withConfig(cmd ConfigCommand) Command {
	return &configLoader{cmd: cmd}
}

type configLoader struct {
	cmd ConfigCommand
}

func (w *configLoader) Run(args []string) error {
	cfg, err := config.Load()
	if err != nil {
		return err
	}
	lv, err := log.ParseLevel(cfg.Log.Level)
	if err != nil {
		return err
	}
	if err := log.Setup(lv, cfg.Log.File); err != nil {
		return err
	}
	return w.cmd.Run(cfg, args)
}

var Registry = map[string]Command{
	"daemon": withConfig(daemon.Command{}),
	"send":   withConfig(send.Command{}),
	"watch":  withConfig(watch.Command{}),
	"status": withConfig(status.Command{}),
	"config": withConfig(configcmd.Command{}),
	"cert":   cert.Command{},
	"setup":  setup.Command{},
	"pair":   withConfig(pair.Command{}),
}
