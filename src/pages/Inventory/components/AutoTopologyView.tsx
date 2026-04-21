import { useMemo, useState } from 'react';
import {
  Box, Typography, Select, MenuItem, FormControl, InputLabel,
  IconButton, Tooltip, Paper, Chip, Stack, Alert,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import type { Environment, IntegrationItem } from '../../../types/inventory.types';
import MermaidRenderer from './MermaidRenderer';

function sanitize(s: string) {
  return s.replace(/["[\](){}]/g, '').replace(/\s+/g, ' ').trim() || '—';
}

function generateTopology(env: Environment, itemName: string, integrations: IntegrationItem[]): string {
  const lines: string[] = ['graph TD'];
  const appId = 'APP';
  const appLabel = sanitize(itemName);
  const infra = env.infrastructureType || '';

  // URL + SSL label for client connection
  const urlLabel = env.webUrl ? sanitize(env.webUrl) : '';
  const sslMark = env.hasSsl ? ' 🔒' : '';
  const clientConnLabel = urlLabel ? `|"🌐 ${urlLabel}${sslMark}"| ` : '';

  // Determine the first infrastructure node ID and its definition
  // so Client can connect directly to it (no separate URL arm).
  const hasInfra = !!infra;

  function buildInfraChain(fromId: string) {
    if (infra === 'LB' || infra === 'LB+Server' || infra === 'LB+K8S' || infra === 'LB+K8S+Server') {
      const lbHost = env.serverHosts ? sanitize(env.serverHosts.split(',')[0].trim()) : 'LB';
      lines.push(`  ${fromId} --> LB["⚖️ Load Balancer\\n${lbHost}"]`);
      if (infra === 'LB+K8S' || infra === 'LB+K8S+Server') {
        lines.push(`  LB --> K8S["☸️ Kubernetes"]`);
        lines.push(`  K8S --> ${appId}["📦 ${appLabel}"]`);
      } else {
        lines.push(`  LB --> ${appId}["📦 ${appLabel}"]`);
      }
    } else if (infra === 'K8S') {
      lines.push(`  ${fromId} --> K8S["☸️ Kubernetes"]`);
      lines.push(`  K8S --> ${appId}["📦 ${appLabel}"]`);
    } else if (infra === 'Cloud') {
      lines.push(`  ${fromId} --> Cloud["☁️ Cloud"]`);
      lines.push(`  Cloud --> ${appId}["📦 ${appLabel}"]`);
    } else if (infra === 'Container') {
      lines.push(`  ${fromId} --> Container["🐳 Container"]`);
      lines.push(`  Container --> ${appId}["📦 ${appLabel}"]`);
    } else {
      // Plain server(s)
      const hosts = env.serverHosts
        ? env.serverHosts.split(',').map(h => h.trim()).filter(Boolean)
        : [];
      if (hosts.length > 0) {
        hosts.forEach((h, i) => {
          if (i === 0) {
            lines.push(`  ${fromId} --> SRV0["🖥️ ${sanitize(h)}"]`);
          } else {
            lines.push(`  SRV${i}["🖥️ ${sanitize(h)}"]`);
          }
          lines.push(`  SRV${i} --> ${appId}["📦 ${appLabel}"]`);
        });
      } else {
        lines.push(`  ${fromId} --> ${appId}["📦 ${appLabel}"]`);
      }
    }
  }

  // --- Build Client → infra chain ---
  if (env.isInternetFacing) {
    // Client → Internet → Firewall → [infra] → APP
    if (clientConnLabel) {
      lines.push(`  Client([👤 İstemci]) -->${clientConnLabel}INET([🌐 İnternet])`);
    } else {
      lines.push(`  Client([👤 İstemci]) --> INET([🌐 İnternet])`);
    }
    lines.push(`  INET -->|HTTPS| FW([🛡️ Güvenlik Duvarı])`);
    if (hasInfra) {
      buildInfraChain('FW');
    } else {
      lines.push(`  FW --> ${appId}["📦 ${appLabel}"]`);
    }
  } else if (urlLabel || env.serverHosts) {
    // Internal/intranet client
    if (hasInfra) {
      // Client → first infra node (with URL label)
      const firstInfraLabel = infra.startsWith('LB')
        ? `LB["⚖️ Load Balancer\\n${env.serverHosts ? sanitize(env.serverHosts.split(',')[0].trim()) : 'LB'}"]`
        : infra === 'K8S' ? 'K8S["☸️ Kubernetes"]'
        : infra === 'Cloud' ? 'Cloud["☁️ Cloud"]'
        : infra === 'Container' ? 'Container["🐳 Container"]'
        : env.serverHosts ? `SRV0["🖥️ ${sanitize(env.serverHosts.split(',')[0].trim())}"]`
        : `${appId}["📦 ${appLabel}"]`;

      lines.push(`  Client([👤 İstemci]) -->${clientConnLabel}${firstInfraLabel}`);

      // Continue the chain from the first node (skip re-adding the first)
      if (infra.startsWith('LB')) {
        if (infra === 'LB+K8S' || infra === 'LB+K8S+Server') {
          lines.push(`  LB --> K8S["☸️ Kubernetes"]`);
          lines.push(`  K8S --> ${appId}["📦 ${appLabel}"]`);
        } else {
          lines.push(`  LB --> ${appId}["📦 ${appLabel}"]`);
        }
      } else if (infra === 'K8S') {
        lines.push(`  K8S --> ${appId}["📦 ${appLabel}"]`);
      } else if (infra === 'Cloud') {
        lines.push(`  Cloud --> ${appId}["📦 ${appLabel}"]`);
      } else if (infra === 'Container') {
        lines.push(`  Container --> ${appId}["📦 ${appLabel}"]`);
      } else {
        // plain servers
        const hosts = env.serverHosts
          ? env.serverHosts.split(',').map(h => h.trim()).filter(Boolean)
          : [];
        hosts.forEach((h, i) => {
          if (i > 0) lines.push(`  SRV${i}["🖥️ ${sanitize(h)}"] --> ${appId}["📦 ${appLabel}"]`);
          else lines.push(`  SRV0 --> ${appId}["📦 ${appLabel}"]`);
        });
        if (hosts.length === 0) lines.push(`  SRV0 --> ${appId}["📦 ${appLabel}"]`);
      }
    } else {
      // No infra, direct client → app
      lines.push(`  Client([👤 İstemci]) -->${clientConnLabel}${appId}["📦 ${appLabel}"]`);
    }
  } else {
    // No URL, no serverHosts - just define the app node
    lines.push(`  ${appId}["📦 ${appLabel}"]`);
  }

  // --- Gateway ---
  if (env.gateway.hasGateway) {
    const gwLabel = env.gateway.gatewayType || 'Gateway';
    const gwHost = env.gateway.gatewayHost ? sanitize(env.gateway.gatewayHost) : gwLabel;
    lines.push(`  ExtSys([🔌 Dış Sistemler]) --> GW["🔀 ${gwLabel}\\n${gwHost}"]`);
    lines.push(`  GW --> ${appId}`);
  }

  // --- Databases — group by host ---
  const dbByHost = new Map<string, typeof env.databases>();
  env.databases.forEach(db => {
    const key = db.dbHost?.trim() || '__nohost__';
    if (!dbByHost.has(key)) dbByHost.set(key, []);
    dbByHost.get(key)!.push(db);
  });

  let sgIdx = 0;
  dbByHost.forEach((dbs, hostKey) => {
    const accessIcon = (type: string) =>
      type === 'read' ? '👁️' : type === 'write' ? '✏️' : '↔️';
    const masterMark = (m: boolean) => m ? ' ★' : '';
    const dbLbl = (db: typeof dbs[0]) =>
      sanitize([db.dbEngine, db.dbName].filter(Boolean).join(' ') || 'DB');

    if (dbs.length === 1) {
      const db = dbs[0];
      const portPart = db.port ? `:${db.port}` : '';
      const hostPart = hostKey !== '__nohost__' ? `\\n🖥️ ${sanitize(hostKey)}${portPart}` : '';
      lines.push(
        `  ${appId} --> DBSG${sgIdx}_0[("🗄️ ${accessIcon(db.accessType)} ${dbLbl(db)}${masterMark(db.isMaster)}${hostPart}")]`
      );
    } else {
      // Group in subgraph
      const portPart = dbs.find(d => d.port)?.port ? `:${dbs.find(d => d.port)!.port}` : '';
      const serverLabel = hostKey !== '__nohost__'
        ? `🖥️ ${sanitize(hostKey)}${portPart}`
        : '🖥️ DB Sunucusu';
      lines.push(`  subgraph DBSG${sgIdx}["${serverLabel}"]`);
      dbs.forEach((db, di) => {
        lines.push(
          `    DBSG${sgIdx}_${di}[("🗄️ ${accessIcon(db.accessType)} ${dbLbl(db)}${masterMark(db.isMaster)}")]`
        );
      });
      lines.push(`  end`);
      dbs.forEach((_, di) => {
        lines.push(`  ${appId} --> DBSG${sgIdx}_${di}`);
      });
    }
    sgIdx++;
  });

  // --- SSL cert (shown separately only when no URL already carried it) ---
  if (env.hasSsl && !env.webUrl && env.sslCertLocation) {
    lines.push(`  ${appId} -. "🔒 ${sanitize(env.sslCertLocation)}" .-> SSLCERT[/Sertifika/]`);
  }

  // --- Integrations ---
  integrations.forEach((intg, i) => {
    const sysName = intg.sourceType === 'internal'
      ? (intg.inventoryName || intg.name)
      : (intg.externalSystemName || intg.name);
    const sysLabel = sanitize(sysName);
    const proto = intg.protocol || '';
    const protoLabel = proto ? `|"${proto}"| ` : '';
    const nodeId = `INTG${i}`;
    if (intg.direction === 'inbound') {
      lines.push(`  ${nodeId}(["🔗 ${sysLabel}"]) -->${protoLabel}${appId}`);
    } else if (intg.direction === 'outbound') {
      lines.push(`  ${appId} -->${protoLabel}${nodeId}(["🔗 ${sysLabel}"])`);
    } else {
      // bidirectional — mermaid doesn't support <--> directly in all renderers, use two arrows
      lines.push(`  ${nodeId}(["🔗 ${sysLabel}"]) -->${protoLabel}${appId}`);
      lines.push(`  ${appId} -->${protoLabel}${nodeId}`);
    }
  });

  return lines.join('\n');
}

interface Props {
  environments: Environment[];
  itemName: string;
  integrations?: IntegrationItem[];
}

export default function AutoTopologyView({ environments, itemName, integrations = [] }: Props) {
  const [envId, setEnvId] = useState<string>(environments[0]?.id ?? '');
  const [copied, setCopied] = useState(false);

  const selectedEnv = environments.find(e => e.id === envId) ?? environments[0];

  const code = useMemo(
    () => selectedEnv ? generateTopology(selectedEnv, itemName, integrations) : '',
    [selectedEnv, itemName, integrations]
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (environments.length === 0) {
    return (
      <Alert severity="info">
        Henüz ortam tanımlanmamış. Ortamlar sekmesinden ortam ekleyin.
      </Alert>
    );
  }

  const hasData = selectedEnv && (
    selectedEnv.serverHosts || selectedEnv.databases.length > 0 ||
    selectedEnv.webUrl || selectedEnv.infrastructureType || selectedEnv.gateway.hasGateway ||
    integrations.length > 0
  );

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Typography variant="subtitle1" fontWeight={600}>Otomatik Topoloji Diyagramı</Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Ortam</InputLabel>
            <Select label="Ortam" value={envId} onChange={e => setEnvId(e.target.value)}>
              {environments.map(env => (
                <MenuItem key={env.id} value={env.id}>{env.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Tooltip title={copied ? 'Kopyalandı!' : 'Mermaid kodunu kopyala'}>
            <IconButton onClick={handleCopy} size="small">
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      {selectedEnv && (
        <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
          {selectedEnv.infrastructureType && (
            <Chip label={`Altyapı: ${selectedEnv.infrastructureType}`} size="small" color="primary" variant="outlined" />
          )}
          {selectedEnv.databases.map(db => (
            <Chip
              key={db.id}
              label={`DB: ${db.dbEngine || 'DB'}${db.isMaster ? ' ★' : ''}`}
              size="small" color="secondary" variant="outlined"
            />
          ))}
          {selectedEnv.isInternetFacing && <Chip label="İnternete Açık" size="small" color="warning" variant="outlined" />}
          {selectedEnv.hasSsl && <Chip label="SSL ✓" size="small" color="success" variant="outlined" />}
          {selectedEnv.gateway.hasGateway && (
            <Chip label={`Gateway: ${selectedEnv.gateway.gatewayType || 'var'}`} size="small" color="info" variant="outlined" />
          )}
          {integrations.length > 0 && (
            <Chip label={`${integrations.length} entegrasyon`} size="small" color="default" variant="outlined" />
          )}
        </Stack>
      )}

      {!hasData ? (
        <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
          <Typography color="text.secondary" variant="body2">
            {selectedEnv?.name} ortamı için altyapı bilgisi girilmemiş.
          </Typography>
        </Paper>
      ) : (
        <>
          <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
            <MermaidRenderer code={code} minHeight={300} />
          </Paper>
          <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
            <Typography variant="caption" color="text.secondary" fontFamily="monospace" component="pre"
              sx={{ whiteSpace: 'pre-wrap', m: 0 }}>
              {code}
            </Typography>
          </Paper>
        </>
      )}
    </Box>
  );
}
