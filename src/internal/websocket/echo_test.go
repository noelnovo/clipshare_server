package websocket

import (
	"testing"
	"time"

	"clipshare/src/internal/clip"
	"clipshare/src/internal/config"
	"clipshare/src/internal/protocol"
)

func newEchoTestServer(got *[]string) *Server {
	cfg := &config.Config{}
	cfg.Timing.EchoWindow = 30 * time.Second
	return New(cfg, "test", func(c clip.Content, _ string) { *got = append(*got, c.Text) })
}

func receive(s *Server, text string) {
	s.ReceiveClipboard(nil, nil, protocol.ClipboardMsg{Text: text, From: "peer"})
}

func TestEchoOfOwnBroadcastIsDropped(t *testing.T) {
	var got []string
	s := newEchoTestServer(&got)
	s.BroadcastLocal(clip.Content{Text: "mine"}, "me")
	receive(s, "mine")
	// An echo still in flight when newer content arrives is dropped too.
	receive(s, "newer")
	receive(s, "mine")
	if len(got) != 1 || got[0] != "newer" {
		t.Fatalf("got %v, want [newer]", got)
	}
}

func TestPeerCanSendBackOldBroadcast(t *testing.T) {
	var got []string
	s := newEchoTestServer(&got)
	s.BroadcastLocal(clip.Content{Text: "mine"}, "me")
	s.lastBroadcastT = time.Now().Add(-remoteDedupWindow)
	receive(s, "newer")
	receive(s, "mine")
	if len(got) != 2 || got[1] != "mine" {
		t.Fatalf("got %v, want [newer mine]", got)
	}
}
