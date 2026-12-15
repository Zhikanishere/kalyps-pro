export type EvidenceStatus =
  | "AVAILABLE"
  | "PARTIAL"
  | "STALE"
  | "SOURCE_CONFLICT"
  | "INSUFFICIENT_DATA"
  | "FAILED"
  | "NOT_CHECKED"
  | "NOT_CONNECTED";

export interface DataFreshness {
  state: "FRESH" | "STALE" | "UNKNOWN";
  observedAt: string | null;
  collectedAt: string | null;
  maxAgeSeconds: number | null;
}

export interface Confidence {
  level: "HIGH" | "MEDIUM" | "LOW" | "UNKNOWN";
  value: number | null;
  method: string;
  limitations: string[];
}

export interface SourceConflict {
  field: string;
  observations: ProviderObservation<unknown>[];
  resolution: "UNRESOLVED" | "RULE_BASED" | "HUMAN_REVIEW";
}

export interface ProviderObservation<T> {
  provider: string;
  value: T | null;
  observedAt: string | null;
  collectedAt: string;
  freshness: DataFreshness;
  status: EvidenceStatus;
  limitations: string[];
}

export interface EvidenceRecord {
  id: string;
  category: string;
  claim: string;
  source: string;
  observedAt: string | null;
  collectedAt: string;
  confidence: Confidence;
  calculationVersion: string | null;
  limitations: string[];
}

export interface Token {
  mintAddress: string;
  name: string | null;
  symbol: string | null;
  decimals: number | null;
  network: "solana-mainnet";
  firstObservedAt: string | null;
  evidenceStatus: EvidenceStatus;
}

export interface MarketSnapshot {
  mintAddress: string;
  marketCapUsd: number | null;
  liquidityUsd: number | null;
  volume24hUsd: number | null;
  priceUsd: number | null;
  observedAt: string | null;
  sources: ProviderObservation<number>[];
}

export interface LiquiditySnapshot {
  mintAddress: string;
  poolAddress: string | null;
  liquidityUsd: number | null;
  observedAt: string | null;
  source: string | null;
  limitations: string[];
}

export interface HolderSnapshot {
  mintAddress: string;
  holderCount: number | null;
  concentrationPercent: number | null;
  observedAt: string | null;
  source: string | null;
  limitations: string[];
}

export interface WalletEvidence {
  walletAddress: string;
  relationship: string;
  evidence: EvidenceRecord[];
  confidence: Confidence;
}

export interface DeveloperEvidence {
  subjectAddress: string | null;
  deploymentCount: number | null;
  relatedWallets: WalletEvidence[];
  evidence: EvidenceRecord[];
  limitations: string[];
}

export interface QuickScanCategory {
  id: "identity" | "market" | "holders" | "security";
  label: string;
  status: EvidenceStatus;
  message: string;
}

export interface QuickScanResult {
  mintAddress: string;
  status: EvidenceStatus;
  completedAt: string;
  categories: QuickScanCategory[];
  evidence: EvidenceRecord[];
  conflicts: SourceConflict[];
  demo: boolean;
  limitations: string[];
}

export interface QuickScanService {
  scan(mintAddress: string, signal?: AbortSignal): Promise<QuickScanResult>;
}

export interface DeepIntelligenceReport {
  mintAddress: string;
  status: EvidenceStatus;
  generatedAt: string;
  ruleVersion: string | null;
  findings: EvidenceRecord[];
  conflicts: SourceConflict[];
  missingInformation: string[];
}

export interface ExitabilityEstimate {
  mintAddress: string;
  requestedAmount: number;
  estimatedOutput: number | null;
  priceImpactPercent: number | null;
  fees: number | null;
  route: string[];
  quotedAt: string | null;
  freshness: DataFreshness;
  limitations: string[];
}

export interface WatchlistItem {
  id: string;
  name: string;
  symbol: string;
  mintDisplay: string;
  liquidityUsd: number | null;
  change24hPercent: number | null;
  status: EvidenceStatus;
  group: string;
  lastChangedMinutes: number;
}

export type WatchlistView = "all" | "review" | "recent";
export type WatchlistSort = "name" | "liquidity" | "change";
