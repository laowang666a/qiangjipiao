"use client";

import { useEffect } from "react";
import { useFlightStore } from "@/store/useFlightStore";

/**
 * 全局键盘快捷键（挂载一次即可）
 * Cmd/Ctrl+K  →  Hero 搜索框聚焦
 * Escape      →  关闭所有面板（由各面板自行监听，此处仅处理搜索清空）
 */
export function KeyboardShortcuts() {
  const { setSearchQuery, searchQuery } = useFlightStore();

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      const isMeta = e.metaKey || e.ctrlKey;

      // Cmd/Ctrl + K → 聚焦搜索框
      if (isMeta && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const input = document.querySelector<HTMLInputElement>(
          'input[placeholder*="搜索"]'
        );
        if (input) {
          input.focus();
          input.select();
          // 平滑滚动到搜索框
          input.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }

      // Escape → 清空搜索（仅当有内容且无 modal 打开时）
      if (e.key === "Escape" && searchQuery) {
        const hasOpenModal =
          document.querySelector("[data-radix-dialog-content]") ||
          document.querySelector("[data-detail-panel]");
        if (!hasOpenModal) setSearchQuery("");
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [searchQuery, setSearchQuery]);

  return null;
}
