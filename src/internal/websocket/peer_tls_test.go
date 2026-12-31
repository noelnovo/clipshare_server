package websocket

import (
	"crypto/tls"
	"path/filepath"
	"testing"

	"plusboard/src/internal/certs"
	"plusboard/src/internal/config"
)

func tlsServer(t *testing.T) (*Server, string) {
	t.Helper()
	dir := t.TempDir()
	if err := certs.Init(dir); err != nil {
		t.Fatal(err)
	}
	if err := certs.Issue(dir, "pc", "server", nil); err != nil {
		t.Fatal(err)
	}
	cfg := config.Default()
	cfg.TLS = config.TLS{
		Enabled: true,
		CA:      filepath.Join(dir, "ca.pem"),
		Cert:    filepath.Join(dir, "server.pem"),
		Key:     filepath.Join(dir, "server.key"),
	}
	return &Server{cfg: cfg}, dir
}

// Two computers with a CA each can connect once one has the file of the other.
func TestPeerCertificateConnectsTwoComputers(t *testing.T) {
	first, firstDir := tlsServer(t)
	second, secondDir := tlsServer(t)
	serverCfg, err := first.tlsConfig()
	if err != nil {
		t.Fatal(err)
	}
	ln, err := tls.Listen("tcp", "127.0.0.1:0", serverCfg)
	if err != nil {
		t.Fatal(err)
	}
	defer ln.Close()
	go func() {
		for {
			conn, err := ln.Accept()
			if err != nil {
				return
			}
			go func() {
				defer conn.Close()
				if conn.(*tls.Conn).Handshake() == nil {
					conn.Write([]byte("k"))
				}
			}()
		}
	}()
	host := ln.Addr().String()
	dial := func() error {
		cfg, err := second.peerTLSConfig(host)
		if err != nil {
			return err
		}
		conn, err := tls.Dial("tcp", host, cfg)
		if err != nil {
			return err
		}
		defer conn.Close()
		// With TLS 1.3, a refused client certificate only shows when reading.
		_, err = conn.Read(make([]byte, 1))
		return err
	}
	if dial() == nil {
		t.Fatal("connected without the certificate")
	}

	p12 := filepath.Join(firstDir, "other-computer.p12")
	if err := certs.NewP12(firstDir, "other-computer", p12); err != nil {
		t.Fatal(err)
	}
	if err := certs.ImportPeer(secondDir, host, p12); err != nil {
		t.Fatal(err)
	}
	if err := dial(); err != nil {
		t.Fatalf("with the certificate: %v", err)
	}
	if err := certs.ImportPeer(secondDir, host, filepath.Join(firstDir, "ca.pem")); err == nil {
		t.Error("a file that is not a .p12 was accepted")
	}
}
