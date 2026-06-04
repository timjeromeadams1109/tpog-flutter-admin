"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

interface AppContentRow {
  scope: string;
  key: string;
  value: string;
  description?: string;
  updated_at?: string;
}

const SCOPES = [
  "home", "chat", "community", "events", "exhibitors", "give", "global",
  "live", "members", "more", "notes", "podcasts", "prayer", "profile",
  "schedule", "settings", "social", "vod"
];

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<AppContentRow[]>([]);
  const [scopeFilter, setScopeFilter] = useState<string>("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [editingRow, setEditingRow] = useState<AppContentRow | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadContent();
  }, []);

  async function loadContent() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("app_content")
        .select("*")
        .order("scope")
        .order("key");

      if (error) throw error;
      setRows(data || []);
    } catch (err) {
      showMessage("error", err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  function showMessage(type: "success" | "error", text: string) {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  }

  async function handleSave(row: AppContentRow) {
    try {
      setSaving(true);
      const { error } = await supabase
        .from("app_content")
        .upsert([{
          scope: row.scope,
          key: row.key,
          value: row.value,
          description: row.description,
          updated_at: new Date().toISOString(),
        }], { onConflict: "scope,key" });

      if (error) throw error;

      await loadContent();
      showMessage("success", "Saved!");
      setIsModalOpen(false);
      setEditingRow(null);
    } catch (err) {
      showMessage("error", err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  const filteredRows = scopeFilter
    ? rows.filter(r => r.scope === scopeFilter)
    : rows;

  if (loading) {
    return <div style={{ padding: "40px", textAlign: "center", color: "#666" }}>Loading...</div>;
  }

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      <h1 style={{ marginBottom: "8px", fontSize: "28px" }}>TPOG Flutter Admin</h1>
      <p style={{ color: "#666", marginBottom: "24px" }}>Edit app content — changes appear in the app within 10 seconds</p>

      {message && (
        <div style={{
          padding: "12px 16px",
          marginBottom: "20px",
          borderRadius: "6px",
          backgroundColor: message.type === "success" ? "#dcfce7" : "#fee2e2",
          color: message.type === "success" ? "#166534" : "#991b1b",
          fontSize: "14px"
        }}>
          {message.text}
        </div>
      )}

      <div style={{ marginBottom: "16px" }}>
        <select
          value={scopeFilter}
          onChange={(e) => setScopeFilter(e.target.value)}
          style={{
            padding: "8px 12px",
            borderRadius: "6px",
            border: "1px solid #e5e7eb",
            fontSize: "14px",
            cursor: "pointer"
          }}
        >
          <option value="">All scopes</option>
          {SCOPES.map(scope => (
            <option key={scope} value={scope}>{scope}</option>
          ))}
        </select>
      </div>

      <div style={{ border: "1px solid #e5e7eb", borderRadius: "6px", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ backgroundColor: "#f3f4f6", borderBottom: "1px solid #e5e7eb" }}>
              <th style={{ padding: "12px", textAlign: "left", fontWeight: "600", fontSize: "14px" }}>Scope</th>
              <th style={{ padding: "12px", textAlign: "left", fontWeight: "600", fontSize: "14px" }}>Key</th>
              <th style={{ padding: "12px", textAlign: "left", fontWeight: "600", fontSize: "14px" }}>Value</th>
              <th style={{ padding: "12px", textAlign: "left", fontWeight: "600", fontSize: "14px" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((row) => (
              <tr key={`${row.scope}-${row.key}`} style={{ borderBottom: "1px solid #f3f4f6" }}>
                <td style={{ padding: "12px", fontSize: "13px", color: "#666", fontFamily: "monospace" }}>{row.scope}</td>
                <td style={{ padding: "12px", fontSize: "13px", color: "#666", fontFamily: "monospace" }}>{row.key}</td>
                <td style={{ padding: "12px", fontSize: "14px", maxWidth: "400px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.value}</td>
                <td style={{ padding: "12px" }}>
                  <button
                    onClick={() => {
                      setEditingRow(row);
                      setIsModalOpen(true);
                    }}
                    style={{
                      padding: "4px 8px",
                      background: "none",
                      border: "none",
                      color: "#2563eb",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: "600"
                    }}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && editingRow && (
        <div style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 50,
          padding: "16px"
        }}>
          <div style={{
            backgroundColor: "white",
            borderRadius: "8px",
            maxWidth: "600px",
            width: "100%",
            padding: "24px"
          }}>
            <h3 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "16px" }}>Edit Content</h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <label style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "6px" }}>Scope</label>
                <input
                  type="text"
                  value={editingRow.scope}
                  disabled
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    fontSize: "14px",
                    backgroundColor: "#f9fafb",
                    color: "#666",
                    cursor: "not-allowed"
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "6px" }}>Key</label>
                <input
                  type="text"
                  value={editingRow.key}
                  disabled
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    fontSize: "14px",
                    backgroundColor: "#f9fafb",
                    color: "#666",
                    cursor: "not-allowed"
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "6px" }}>Value</label>
                <textarea
                  value={editingRow.value}
                  onChange={(e) => setEditingRow({ ...editingRow, value: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontFamily: "monospace",
                    minHeight: "100px",
                    resize: "vertical"
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "14px", fontWeight: "600", marginBottom: "6px" }}>Description</label>
                <input
                  type="text"
                  value={editingRow.description || ""}
                  onChange={(e) => setEditingRow({ ...editingRow, description: e.target.value })}
                  placeholder="Optional notes"
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "6px",
                    fontSize: "14px"
                  }}
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingRow(null);
                }}
                style={{
                  flex: 1,
                  padding: "10px 16px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "6px",
                  backgroundColor: "white",
                  color: "#111",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleSave(editingRow)}
                disabled={saving}
                style={{
                  flex: 1,
                  padding: "10px 16px",
                  backgroundColor: saving ? "#9ca3af" : "#2563eb",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: saving ? "not-allowed" : "pointer",
                  fontSize: "14px",
                  fontWeight: "600"
                }}
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
