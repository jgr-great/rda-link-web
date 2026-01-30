import { useState, useEffect } from "react";
import { useSignMessage, useDisconnect } from "wagmi";
import { useWalletSync } from "@/hooks/useWalletSync";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAuthStore } from "@/stores/auth";
import { walletApi } from "@/api";
import type { WalletBinding } from "@/types";

export function WalletsPage() {
  const { address, isConnected } = useWalletSync();
  const signMessage = useSignMessage();
  const disconnect = useDisconnect();
  const { isLoggedIn, did, hasDID } = useAuthStore();

  const [wallets, setWallets] = useState<WalletBinding[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [unbinding, setUnbinding] = useState<string | null>(null);

  // 加载钱包列表
  useEffect(() => {
    async function loadWallets() {
      try {
        const list = await walletApi.list();
        setWallets(list);
      } catch (err: any) {
        setError(err.message || "加载失败");
      } finally {
        setLoading(false);
      }
    }

    if (isLoggedIn) {
      loadWallets();
    } else {
      setLoading(false);
    }
  }, [isLoggedIn]);

  // 绑定当前钱包
  const handleBind = async () => {
    if (!address) return;

    setError("");
    setSuccess("");

    try {
      // 获取 nonce
      const { nonce, message } = await walletApi.getNonce(address);

      // 签名
      const signature = await signMessage.mutateAsync({ message });

      // 绑定
      const binding = await walletApi.bind({ address, signature, nonce });

      setWallets([...wallets, binding]);
      setSuccess("钱包绑定成功");
    } catch (err: any) {
      if (err.message?.includes("User rejected")) {
        setError("您取消了签名");
      } else {
        setError(err.message || "绑定失败");
      }
    }
  };

  // 解绑钱包
  const handleUnbind = async (walletAddress: string) => {
    setError("");
    setSuccess("");
    setUnbinding(walletAddress);

    try {
      // 需要用当前连接的钱包签名确认
      const message = `Unbind wallet: ${walletAddress}\nTimestamp: ${new Date().toISOString()}`;
      const signature = await signMessage.mutateAsync({ message });

      await walletApi.unbind(walletAddress, signature);

      setWallets(wallets.filter((w) => w.address !== walletAddress));
      setSuccess("钱包解绑成功");
    } catch (err: any) {
      if (err.message?.includes("User rejected")) {
        setError("您取消了签名");
      } else {
        setError(err.message || "解绑失败");
      }
    } finally {
      setUnbinding(null);
    }
  };

  // 设为主钱包
  const handleSetPrimary = async (walletAddress: string) => {
    setError("");

    try {
      await walletApi.setPrimary(walletAddress);
      setWallets(
        wallets.map((w) => ({
          ...w,
          isPrimary: w.address === walletAddress,
        })),
      );
      setSuccess("已设为主钱包");
    } catch (err: any) {
      setError(err.message || "设置失败");
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">🔐</div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">请先登录</h1>
        <p className="text-slate-500">登录后管理您的钱包</p>
      </div>
    );
  }

  const isCurrentWalletBound = wallets.some((w) => w.address === address);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">钱包管理</h1>
        <p className="text-slate-500 mt-1">管理与账户绑定的钱包地址</p>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">
          {success}
        </div>
      )}

      {/* 当前连接的钱包 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">当前钱包</h2>

        {isConnected && address ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600">🦊</span>
              </div>
              <div>
                <div className="font-mono text-sm text-slate-900">
                  {address.slice(0, 6)}...{address.slice(-4)}
                </div>
                <div className="text-xs text-green-600">已连接</div>
                {hasDID && did && (
                  <div className="text-xs text-slate-500 mt-1">
                    已关联 DID:{" "}
                    <span className="font-mono">{did.slice(0, 20)}...</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              {!isCurrentWalletBound && (
                <button
                  onClick={handleBind}
                  className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                >
                  绑定此钱包
                </button>
              )}
              <button
                onClick={() => disconnect.mutate()}
                className="px-4 py-2 border border-slate-200 text-slate-600 text-sm rounded-lg hover:bg-slate-50"
              >
                断开连接
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="text-slate-500">未连接钱包</div>
            <ConnectButton />
          </div>
        )}
      </div>

      {/* 已绑定的钱包列表 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          已绑定钱包
        </h2>

        {loading ? (
          <div className="text-center py-8 text-slate-500">加载中...</div>
        ) : wallets.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            暂未绑定任何钱包
          </div>
        ) : (
          <div className="space-y-3">
            {wallets.map((wallet) => (
              <div
                key={wallet.address}
                className={`p-4 rounded-lg border ${
                  wallet.isPrimary
                    ? "border-blue-200 bg-blue-50"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-sm">
                      {wallet.walletType === "metamask" ? "🦊" : "👛"}
                    </div>
                    <div>
                      <div className="font-mono text-sm text-slate-900">
                        {wallet.address.slice(0, 10)}...
                        {wallet.address.slice(-8)}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-slate-500">
                          {wallet.walletType}
                        </span>
                        {wallet.isPrimary && (
                          <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
                            主钱包
                          </span>
                        )}
                        {wallet.address === address && (
                          <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                            当前连接
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {!wallet.isPrimary && (
                      <button
                        onClick={() => handleSetPrimary(wallet.address)}
                        className="text-xs text-blue-600 hover:text-blue-700"
                      >
                        设为主钱包
                      </button>
                    )}
                    <button
                      onClick={() => handleUnbind(wallet.address)}
                      disabled={unbinding === wallet.address}
                      className="text-xs text-red-600 hover:text-red-700 disabled:opacity-50"
                    >
                      {unbinding === wallet.address ? "解绑中..." : "解绑"}
                    </button>
                  </div>
                </div>
                <div className="mt-2 text-xs text-slate-400">
                  绑定于 {new Date(wallet.boundAt).toLocaleString("zh-CN")}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 说明 */}
      <div className="mt-6 p-4 bg-slate-50 rounded-xl">
        <h3 className="font-medium text-slate-900 mb-2">说明</h3>
        <ul className="text-sm text-slate-600 space-y-1">
          <li>• 每个钱包地址只能绑定一个账户</li>
          <li>• 主钱包用于 DID 相关操作的默认签名</li>
          <li>• 解绑钱包需要使用当前连接的钱包签名确认</li>
          <li>• 如果钱包已创建 DID，解绑后 DID 仍然有效</li>
        </ul>
      </div>
    </div>
  );
}
