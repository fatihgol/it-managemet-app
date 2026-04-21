import type { DeploymentType, LicenseStatus, UsageStatus } from './common.types';

export type InventoryType =
  | 'Application'
  | 'WebService'
  | 'Integration'
  | 'Device'
  | 'Database'
  | 'Infrastructure'
  | 'Platform';

export type IntegrationDirection = 'inbound' | 'outbound' | 'bidirectional';

export type IntegrationProtocol =
  | 'REST'
  | 'SOAP'
  | 'AMQP'
  | 'Kafka'
  | 'JDBC'
  | 'FTP'
  | 'SFTP'
  | 'MQ'
  | 'GraphQL'
  | 'gRPC'
  | 'Other';

export type DbEngine =
  | 'Oracle'
  | 'MSSQL'
  | 'PostgreSQL'
  | 'MongoDB'
  | 'MySQL'
  | 'Redis'
  | 'Elasticsearch'
  | 'SQLite'
  | 'Other'
  | '';

export type DbAccessType = 'read' | 'write' | 'readwrite';

export type InfrastructureType =
  | 'Server'
  | 'LB'
  | 'K8S'
  | 'LB+Server'
  | 'LB+K8S'
  | 'LB+K8S+Server'
  | 'Cloud'
  | 'Container'
  | 'Other'
  | '';

export type GatewayType =
  | 'WSO2'
  | 'Kong'
  | 'NGINX'
  | 'APIM'
  | 'Traefik'
  | 'HAProxy'
  | 'Istio'
  | 'Envoy'
  | 'Other'
  | '';

export type DiagramFormat = 'drawio' | 'mermaid' | 'excalidraw';

export type DiagramType = 'topology' | 'flow' | 'architecture' | 'sequence' | 'other';

export interface DbConnection {
  id: string;
  dbEngine: DbEngine;
  dbHost: string;
  dbName: string;
  port: string;
  accessType: DbAccessType;
  isMaster: boolean;
  description: string;
}

export interface GatewayConfig {
  hasGateway: boolean;
  gatewayType: GatewayType;
  gatewayHost: string;
  description: string;
}

export interface Environment {
  id: string;
  name: string;
  serverHosts: string;
  webUrl: string;
  port: string;
  notes: string;
  infrastructureType: InfrastructureType;
  isInternetFacing: boolean;
  hasSsl: boolean;
  sslCertLocation: string;
  databases: DbConnection[];
  gateway: GatewayConfig;
}

export interface IntegrationEndpoint {
  environmentId: string;
  environmentName: string;
  url: string;
  notes: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  sourceType: 'internal' | 'external';
  inventoryId: string;
  inventoryName: string;
  externalSystemName: string;
  description: string;
  protocol: IntegrationProtocol | '';
  direction: IntegrationDirection;
  dataFormat: string;
  endpoints: IntegrationEndpoint[];
}

export interface ApprovalConfig {
  changeScenario: string;
  requiresCommitteeApproval: boolean;
  requiresITOwnerApproval: boolean;
  requiresBusinessOwnerApproval: boolean;
  notifyList: string[];
}

export interface DiagramVersion {
  version: number;
  content: string;
  changeNote: string;
  createdAt: string;
}

export interface DiagramItem {
  id: string;
  name: string;
  description: string;
  diagramType: DiagramType;
  format: DiagramFormat;
  content: string;
  currentVersion: number;
  versions: DiagramVersion[];
  createdAt: string;
  updatedAt: string;
}

export type LicenseType =
  | 'Perpetual'
  | 'Subscription'
  | 'Trial'
  | 'OEM'
  | 'Freeware'
  | 'OpenSource'
  | 'Enterprise'
  | 'PerUser'
  | 'PerDevice'
  | 'Concurrent'
  | 'Other'
  | '';

export type LicenseItemStatus =
  | 'Aktif'
  | 'Süresi Dolmuş'
  | 'Yakında Dolacak'
  | 'Askıya Alındı'
  | 'Beklemede'
  | '';

export type ContractType =
  | 'NDA'
  | 'SLA'
  | 'ServiceAgreement'
  | 'SupportAgreement'
  | 'MaintenanceAgreement'
  | 'PurchaseAgreement'
  | 'AdditionalAgreement'
  | 'Other'
  | '';

export interface LicenseRecord {
  id: string;
  licenseName: string;
  vendor: string;
  version: string;
  licenseType: LicenseType;
  purchaseDate: string;
  validityPeriod: string;
  expiryDate: string;
  renewalDate: string;
  userCount: string;
  deviceCount: string;
  cost: string;
  currency: string;
  licenseKey: string;
  status: LicenseItemStatus;
  notes: string;
}

export interface ContractDocument {
  id: string;
  contractType: ContractType;
  contractName: string;
  contractNo: string;
  startDate: string;
  endDate: string;
  description: string;
  fileName: string;
  fileContent: string;
  fileType: string;
  uploadedAt: string;
}

export interface InventoryItem {
  id: string;
  inventoryType: InventoryType;
  parentId: string;
  parentName: string;
  name: string;
  description: string;
  deploymentType: DeploymentType;
  licenseStatus: LicenseStatus;
  usageStatus: UsageStatus;
  itSystemOwner: string;
  itUnit: string;
  itDepartment: string;
  businessOwner: string;
  businessDepartment: string;
  environmentNotes: string;
  environments: Environment[];
  approvalConfig: ApprovalConfig;
  integrations: IntegrationItem[];
  diagrams: DiagramItem[];
  licenses: LicenseRecord[];
  contracts: ContractDocument[];
  supplierId: string;
  supplierName: string;
  serviceDetail: string;
  createdAt: string;
  updatedAt: string;
}
