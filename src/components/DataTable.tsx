"use client";

interface Column {
  key: string;
  label: string;
  align?: "left" | "right" | "center";
  render?: (value: unknown, row: Record<string, unknown>) => React.ReactNode;
}

interface DataTableProps {
  columns: Column[];
  data: Record<string, unknown>[];
  maxHeight?: string;
}

export default function DataTable({ columns, data, maxHeight }: DataTableProps) {
  return (
    <div
      className="rounded-[10px] overflow-hidden"
      style={{ background: "white", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
    >
      <div style={{ maxHeight, overflowY: maxHeight ? "auto" : undefined }}>
        <table className="w-full text-sm" style={{ fontFamily: "var(--font-body)" }}>
          <thead>
            <tr style={{ background: "#073363" }}>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-3 py-2.5 text-xs font-bold uppercase tracking-wide"
                  style={{
                    color: "#B2E6F3",
                    textAlign: col.align || "left",
                    fontFamily: "var(--font-heading)",
                    position: "sticky",
                    top: 0,
                    background: "#073363",
                  }}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr
                key={i}
                className="border-b transition-colors hover:bg-blue-50/50"
                style={{ borderColor: "#E2E8F0", background: i % 2 === 0 ? "white" : "#F8FAFC" }}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="px-3 py-2"
                    style={{ textAlign: col.align || "left", color: "#1A2B3C" }}
                  >
                    {col.render ? col.render(row[col.key], row) : String(row[col.key] ?? "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
