"use client";

import React, { useState } from "react";
import {
  KULTURMILJO_MATRIX,
  NATURMILJO_MATRIX,
  SAMFUNNSSTABILITET_MATRIX,
} from "@/data/dsbReference";
import { ConsequenceScore } from "@/types/ros";
import { X } from "lucide-react";

interface ConsequenceHelperProps {
  helperType: "samfunnsstabilitet" | "naturmiljo" | "kulturmiljo";
  title: string;
  initialMultiAreaBoost?: boolean;
  onApply: (score: ConsequenceScore, note: string, multiAreaBoost?: boolean) => void;
  onClose: () => void;
}

export function ConsequenceHelperPanel({
  helperType,
  title,
  initialMultiAreaBoost = false,
  onApply,
  onClose,
}: ConsequenceHelperProps) {
  const [multiAreaBoost, setMultiAreaBoost] = useState(initialMultiAreaBoost);

  const matrix =
    helperType === "samfunnsstabilitet"
      ? SAMFUNNSSTABILITET_MATRIX
      : helperType === "naturmiljo"
      ? NATURMILJO_MATRIX
      : KULTURMILJO_MATRIX;

  const rowHeaderLabel =
    helperType === "kulturmiljo" ? "Grad av ødeleggelse" : "Varighet";
  const colHeaderLabel =
    helperType === "samfunnsstabilitet"
      ? "Andel berørte"
      : helperType === "naturmiljo"
      ? "Geografisk utbredelse"
      : "Vernestatus";

  const handleCellClick = (rIdx: number, cIdx: number) => {
    const baseScore = matrix.scores[rIdx][cIdx];
    const finalScore = Math.min(
      5,
      baseScore + (helperType === "samfunnsstabilitet" && multiAreaBoost ? 1 : 0)
    ) as ConsequenceScore;

    const note =
      helperType === "samfunnsstabilitet"
        ? `${matrix.cols[cIdx]} berørt i ${matrix.rows[rIdx]}${
            multiAreaBoost ? " (+1 nivå pga. flere rammede områder)" : ""
          }`
        : helperType === "naturmiljo"
        ? `Utbredelse ${matrix.cols[cIdx]}, varighet ${matrix.rows[rIdx]}`
        : `${matrix.cols[cIdx]} – ${matrix.rows[rIdx].toLowerCase()} ødeleggelse`;

    onApply(finalScore, note, multiAreaBoost);
  };

  return (
    <div className="mt-3 rounded-[4px] border border-ax-blue-border-strong border-l-4 border-l-ax-blue bg-ax-blue-soft p-4">
      <div className="mb-2.5 flex items-start justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold tracking-wide text-ax-blue-deep uppercase">
            DSB Hjelpematrise
          </div>
          <div className="text-xs font-bold text-ax-text">{title}</div>
          <p className="text-[11px] text-ax-text-subtle">
            Klikk i cellen som best beskriver hendelsen for å sette konsekvenskategori (0–5)
            automatisk.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-[4px] border border-ax-blue-border-strong bg-ax-surface p-1 text-ax-text-subtle hover:text-ax-text"
          aria-label="Lukk hjelpematrise"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {helperType === "samfunnsstabilitet" && (
        <label className="mb-3 inline-flex cursor-pointer items-center gap-2 rounded-[4px] border border-ax-border-input bg-ax-surface px-3 py-1.5 text-xs font-semibold text-ax-text">
          <input
            type="checkbox"
            checked={multiAreaBoost}
            onChange={(e) => setMultiAreaBoost(e.target.checked)}
            className="h-3.5 w-3.5 accent-ax-blue-btn"
          />
          Flere områder rammes samtidig (f.eks. både strøm og ekom, eller mat og vann):{" "}
          <span className="font-mono font-bold text-ax-blue">+1 nivå (maks 5)</span>
        </label>
      )}

      <div className="overflow-x-auto rounded-[4px] border border-ax-border bg-ax-surface">
        <table className="w-full min-w-[460px] border-collapse text-center text-xs">
          <thead>
            <tr className="border-b-2 border-ax-border-strong bg-ax-subtle text-[11px] font-bold text-ax-text">
              <th className="px-2.5 py-2 text-left">
                {rowHeaderLabel} \ {colHeaderLabel}
              </th>
              {matrix.cols.map((col) => (
                <th key={col} className="px-2 py-2">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ax-subtle">
            {matrix.rows.map((row, rIdx) => (
              <tr key={row}>
                <td className="bg-ax-bg px-2.5 py-2 text-left text-[11px] font-bold text-ax-text">
                  {row}
                </td>
                {matrix.cols.map((col, cIdx) => {
                  const base = matrix.scores[rIdx][cIdx];
                  const val = Math.min(
                    5,
                    base + (helperType === "samfunnsstabilitet" && multiAreaBoost ? 1 : 0)
                  );
                  const tone =
                    val >= 5
                      ? "bg-ax-heat-5-bg text-ax-danger-strong-text hover:brightness-95 dark:hover:brightness-125"
                      : val === 4
                      ? "bg-ax-heat-4-bg text-ax-danger-text hover:brightness-95 dark:hover:brightness-125"
                      : val === 3
                      ? "bg-ax-heat-3-bg text-ax-warn-text hover:brightness-95 dark:hover:brightness-125"
                      : val === 2
                      ? "bg-ax-heat-2-bg text-ax-warn-text hover:brightness-95 dark:hover:brightness-125"
                      : "bg-ax-heat-1-bg text-ax-success-text hover:brightness-95 dark:hover:brightness-125";
                  return (
                    <td key={col} className="border-l border-ax-subtle p-1">
                      <button
                        type="button"
                        onClick={() => handleCellClick(rIdx, cIdx)}
                        className={`w-full rounded-[4px] py-2 font-mono text-sm font-bold tabular transition ${tone}`}
                        title={`Velg kategori ${val} (${row}, ${col})`}
                      >
                        {val}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
