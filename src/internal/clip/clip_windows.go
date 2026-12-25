package clip

import (
	"fmt"

	"golang.design/x/clipboard"

	"clipshare/src/internal/config"
	"clipshare/src/internal/consts"
)

type winClip struct {
	write func(clipboard.Format, []byte) <-chan struct{}
}

// New returns a clipboard backend for the current platform.
func New() (Interface, error) {
	return NewForConfig(nil)
}

// NewForConfig returns a clipboard backend for Windows. The config is ignored
// because Windows uses the system clipboard API directly.
func NewForConfig(cfg *config.Config) (Interface, error) {
	if err := clipboard.Init(); err != nil {
		return nil, fmt.Errorf("clipboard init: %w", err)
	}
	return &winClip{write: clipboard.Write}, nil
}

func (c *winClip) Read() (Content, error) {
	if img := clipboard.Read(clipboard.FmtImage); len(img) > 0 {
		return Content{Kind: KindImage, Image: img, Mime: consts.DefaultImageMime}, nil
	}
	return Content{Kind: KindText, Text: string(clipboard.Read(clipboard.FmtText))}, nil
}

func (c *winClip) Write(content Content) error {
	var changed <-chan struct{}
	if content.Kind == KindImage {
		changed = c.write(clipboard.FmtImage, content.Image)
	} else {
		changed = c.write(clipboard.FmtText, []byte(content.Text))
	}
	// Write is synchronous. Waiting on changed would hold the watcher lock
	// until the next copy, letting queued remote writes overwrite it.
	if changed == nil {
		return fmt.Errorf("Windows clipboard write failed")
	}
	return nil
}

func (c *winClip) Close() {}
