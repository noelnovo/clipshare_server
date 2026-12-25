package clip

import (
	"testing"
	"time"

	"golang.design/x/clipboard"
)

func TestRemoteWritesFinishBeforeNextLocalCopy(t *testing.T) {
	changed := make(chan struct{})
	defer close(changed)
	var writes int
	c := &winClip{write: func(clipboard.Format, []byte) <-chan struct{} {
		writes++
		return changed
	}}
	w := NewWatcher(c, time.Second, nil)
	done := make(chan struct{})
	go func() {
		w.LocalWrite(Content{Kind: KindText, Text: "first"})
		w.LocalWrite(Content{Kind: KindImage, Image: []byte{1}})
		close(done)
	}()
	select {
	case <-done:
		if writes != 2 {
			t.Fatalf("got %d writes, want 2", writes)
		}
	case <-time.After(time.Second):
		t.Fatal("remote writes blocked waiting for a clipboard change")
	}
}

func TestWindowsClipboardWriteFailure(t *testing.T) {
	c := &winClip{write: func(clipboard.Format, []byte) <-chan struct{} { return nil }}
	if c.Write(Content{Kind: KindText, Text: "test"}) == nil {
		t.Fatal("expected a write error")
	}
}
