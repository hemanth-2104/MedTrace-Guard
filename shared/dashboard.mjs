// Keep results from a previous selection out of the current dashboard.
export class LatestRequest {
  version = 0;

  cancel() { this.version++; }

  async run(work, onValue, onError = () => {}) {
    const version = ++this.version;
    try {
      const value = await work();
      if (version !== this.version) return false;
      onValue(value);
      return true;
    } catch (error) {
      if (version !== this.version) return false;
      onError(error);
      return false;
    }
  }
}

export function positiveBatchId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// Fetch one complete view before publishing it. The caller guards its request.
export async function readLedger(contract, {id, offset = 0, historyOffset = 0}) {
  const count = Number(await contract.batchCount());
  const ids = Array.from({length: Math.max(0, Math.min(12, count - offset))}, (_, i) => offset + i + 1);
  const rowsPromise = Promise.all(ids.map(async id => ({id, ...await contract.getBatch(id).then(b => ({
    drug: b.drug, code: b.code, custodian: b.custodian, recalled: b.recalled,
    hold: b.hold, remainingUnits: b.remainingUnits, stage: b.stage, expiresAt: b.expiresAt
  }))})));
  const detailPromise = id > 0 && id <= count ? Promise.all([
    contract.getBatch(id), contract.getHistory(id, historyOffset, 20),
    contract.pending(id), contract.eligibility(id), contract.historyCount(id)
  ]) : Promise.resolve([null, [], null, null, 0]);
  const [rows, [batch, entries, pending, eligibility, total]] = await Promise.all([rowsPromise, detailPromise]);
  const history = entries.map((entry, index) => ({
    kind: entry.kind, actor: entry.actor, counterparty: entry.counterparty,
    timestamp: entry.timestamp, evidence: entry.evidence, value: entry.value,
    units: entry.units, entryId: historyOffset + index
  }));
  return {id, count, rows, batch, history, pending, eligibility, historyTotal: Number(total)};
}
