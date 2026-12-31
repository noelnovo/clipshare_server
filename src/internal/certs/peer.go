package certs

import (
	"bytes"
	"crypto/tls"
	"crypto/x509"
	"encoding/pem"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	pkcs12 "software.sslmate.com/src/go-pkcs12"

	"plusboard/src/internal/consts"
)

// PeerFile is where the identity that another computer made for this one is
// kept: the certificate, its key and the CA of that computer.
func PeerFile(dir, host string) string {
	return filepath.Join(dir, "peers", strings.ReplaceAll(strings.ToLower(host), ":", "_")+".pem")
}

// ImportPeer stores the .p12 file that the computer host made, to connect to it.
// Only the connection to host uses it: its CA is not trusted for anything else.
func ImportPeer(dir, host, p12Path string) error {
	data, err := os.ReadFile(p12Path)
	if err != nil {
		return err
	}
	key, leaf, cas, err := pkcs12.DecodeChain(data, consts.P12Password)
	if err != nil || len(cas) == 0 {
		return fmt.Errorf("%s is not a Plusboard certificate", p12Path)
	}
	keyDER, err := x509.MarshalPKCS8PrivateKey(key)
	if err != nil {
		return err
	}
	var buf bytes.Buffer
	blocks := []*pem.Block{{Type: "CERTIFICATE", Bytes: leaf.Raw}, {Type: "PRIVATE KEY", Bytes: keyDER}}
	for _, ca := range cas {
		blocks = append(blocks, &pem.Block{Type: "CERTIFICATE", Bytes: ca.Raw})
	}
	for _, block := range blocks {
		if err := pem.Encode(&buf, block); err != nil {
			return err
		}
	}
	path := PeerFile(dir, host)
	if err := os.MkdirAll(filepath.Dir(path), 0o700); err != nil {
		return err
	}
	return os.WriteFile(path, buf.Bytes(), 0o600)
}

// LoadPeer returns the identity and the CA to use with the computer host. found
// is false when ImportPeer was not used for it.
func LoadPeer(dir, host string) (cert tls.Certificate, pool *x509.CertPool, found bool, err error) {
	path := PeerFile(dir, host)
	data, err := os.ReadFile(path)
	if errors.Is(err, os.ErrNotExist) {
		return cert, nil, false, nil
	}
	if err != nil {
		return cert, nil, false, err
	}
	if cert, err = tls.X509KeyPair(data, data); err != nil {
		return cert, nil, false, fmt.Errorf("load %s: %w", path, err)
	}
	all, err := parseAllCerts(data)
	if err != nil {
		return cert, nil, false, fmt.Errorf("load %s: %w", path, err)
	}
	pool = x509.NewCertPool()
	for _, c := range all {
		if c.IsCA {
			pool.AddCert(c)
		}
	}
	return cert, pool, true, nil
}
