"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Bell, BellOff, Mail, Smartphone, MessageSquare, Trash2, X, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useFlightStore } from "@/store/useFlightStore";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

const CHANNEL_ICONS = {
  email: <Mail className="w-3.5 h-3.5" />,
  push: <Smartphone className="w-3.5 h-3.5" />,
  wechat: <MessageSquare className="w-3.5 h-3.5" />,
};

const CHANNEL_LABELS = {
  email: "邮件",
  push: "推送",
  wechat: "微信",
};

export function AlertConfigPanel() {
  const { alertPanelOpen, setAlertPanelOpen, alerts, removeAlert, toggleAlert } =
    useFlightStore();

  const activeCount = alerts.filter((a) => a.isActive).length;

  return (
    <Dialog open={alertPanelOpen} onOpenChange={setAlertPanelOpen}>
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl sky-gradient flex items-center justify-center">
              <Bell className="w-4 h-4 text-white" />
            </div>
            <span>降价预警</span>
            {activeCount > 0 && (
              <Badge className="ml-1 bg-sky-500 text-white border-0 text-xs">
                {activeCount} 条激活
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="mt-2 space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          <AnimatePresence mode="popLayout">
            {alerts.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-12 text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-3">
                  <Bell className="w-7 h-7 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium">暂无预警</p>
                <p className="text-xs text-muted-foreground mt-1">
                  点击机票卡片上的铃铛图标即可添加
                </p>
              </motion.div>
            ) : (
              alerts.map((alert) => (
                <motion.div
                  key={alert.id}
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20, height: 0 }}
                  className={cn(
                    "p-4 rounded-xl border transition-colors",
                    alert.isActive
                      ? "border-sky-400/30 bg-sky-500/5"
                      : "border-border/60 bg-muted/30 opacity-60"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      {/* Destination + airline */}
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-semibold truncate">
                          {alert.destinationCity}
                        </p>
                        <span className="text-xs text-muted-foreground truncate">
                          {alert.airlineName}
                        </span>
                      </div>

                      {/* Target price */}
                      <div className="flex items-baseline gap-1.5 mb-2">
                        <span className="text-xs text-muted-foreground">目标价</span>
                        <span className="text-base font-bold text-sky-500 tabular-nums">
                          {formatPrice(alert.targetPrice)}
                        </span>
                        <span className="text-[10px] text-muted-foreground">以下提醒</span>
                      </div>

                      {/* Channels */}
                      <div className="flex gap-1.5">
                        {alert.notifyChannels.map((ch) => (
                          <span
                            key={ch}
                            className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground"
                          >
                            {CHANNEL_ICONS[ch]}
                            {CHANNEL_LABELS[ch]}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {/* Toggle active */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className={cn(
                          "h-8 w-8 rounded-lg",
                          alert.isActive
                            ? "text-sky-500 hover:bg-sky-500/10"
                            : "text-muted-foreground"
                        )}
                        onClick={() => toggleAlert(alert.id)}
                        title={alert.isActive ? "暂停预警" : "启用预警"}
                      >
                        {alert.isActive ? (
                          <Bell className="w-3.5 h-3.5" fill="currentColor" />
                        ) : (
                          <BellOff className="w-3.5 h-3.5" />
                        )}
                      </Button>

                      {/* Delete */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
                        onClick={() => removeAlert(alert.id)}
                        title="删除预警"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Footer tips */}
        {alerts.length > 0 && (
          <div className="pt-3 border-t border-border/60">
            <p className="text-xs text-muted-foreground text-center">
              当票价降至目标价时，系统将通过所选渠道发送通知（模拟演示）
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
