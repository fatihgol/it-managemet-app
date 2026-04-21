import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { Box, Alert, CircularProgress } from '@mui/material';

mermaid.initialize({ startOnLoad: false, theme: 'default', securityLevel: 'loose' });

let idCounter = 0;

interface Props {
  code: string;
  minHeight?: number | string;
}

export default function MermaidRenderer({ code, minHeight = 200 }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const idRef = useRef(`mermaid-${++idCounter}`);

  useEffect(() => {
    if (!containerRef.current || !code.trim()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    // Use a new unique ID each render to avoid conflicts with previously injected SVG IDs
    const id = `mermaid-${++idCounter}`;
    idRef.current = id;
    mermaid.render(id, code)
      .then(({ svg }) => {
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
        setLoading(false);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : String(err));
        setLoading(false);
      });
  }, [code]);

  if (error) {
    return <Alert severity="error" sx={{ mt: 1 }}>Diyagram render hatası: {error}</Alert>;
  }

  return (
    <Box sx={{ position: 'relative', minHeight }}>
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight }}>
          <CircularProgress size={24} />
        </Box>
      )}
      <Box
        ref={containerRef}
        sx={{
          display: loading ? 'none' : 'flex',
          justifyContent: 'center',
          '& svg': { maxWidth: '100%', height: 'auto' },
        }}
      />
    </Box>
  );
}
