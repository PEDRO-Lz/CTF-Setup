
import { useEffect, useState } from "react";

const files = [
  { name: "combined_directories.txt", path: "/setup/lists/combined_directories.txt" },
  { name: "milw0rm-dictionary.txt", path: "/setup/lists/milw0rm-dictionary.txt" },
];

const SetupDownloads = () => {
  const [contents, setContents] = useState({});

  useEffect(() => {
    files.forEach(file => {
      fetch(file.path)
        .then(res => res.ok ? res.text() : "Arquivo não encontrado")
        .then(text => setContents(c => ({ ...c, [file.name]: text })))
        .catch(() => setContents(c => ({ ...c, [file.name]: "Erro ao carregar" })));
    });
  }, []);

  return (
    <div style={{ padding: 32, fontFamily: "monospace" }}>
      <h1 style={{ marginBottom: 24 }}>Wordlists</h1>
      {files.map(file => (
        <div key={file.name} style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 18, marginBottom: 8 }}>{file.name}</h2>
          <pre style={{
            background: "#222",
            color: "#fff",
            padding: 16,
            borderRadius: 8,
            maxHeight: 400,
            overflow: "auto",
            fontSize: 14,
          }}>{contents[file.name] || "Carregando..."}</pre>
        </div>
      ))}
    </div>
  );
};

export default SetupDownloads