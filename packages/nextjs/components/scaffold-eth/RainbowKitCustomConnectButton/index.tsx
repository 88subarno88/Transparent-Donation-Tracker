import { useEffect, useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";

export const RainbowKitCustomConnectButton = () => {
  // Prevent hydration mismatch
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <ConnectButton.Custom>
      {({ account, chain, openAccountModal, openChainModal, openConnectModal, mounted: rainbowMounted }) => {
        const ready = mounted && rainbowMounted;

        return (
          <div
            {...(!ready && {
              "aria-hidden": true,
              style: {
                opacity: 0,
                pointerEvents: "none",
                userSelect: "none",
              },
            })}
          >
            {(() => {
              if (!ready) {
                return (
                  <button className="btn btn-primary btn-sm" type="button" disabled>
                    Loading...
                  </button>
                );
              }

              if (!account) {
                return (
                  <button 
                    className="btn btn-primary btn-sm" 
                    onClick={openConnectModal} 
                    type="button"
                    suppressHydrationWarning
                  >
                    Connect Wallet
                  </button>
                );
              }

              if (chain?.unsupported) {
                return (
                  <button 
                    className="btn btn-error btn-sm" 
                    onClick={openChainModal} 
                    type="button"
                    suppressHydrationWarning
                  >
                    Wrong Network
                  </button>
                );
              }

              return (
                <div className="flex gap-2">
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={openChainModal}
                    type="button"
                    suppressHydrationWarning
                  >
                    {chain?.hasIcon && (
                      <div
                        style={{
                          background: chain.iconBackground,
                          width: 16,
                          height: 16,
                          borderRadius: 999,
                          overflow: "hidden",
                          marginRight: 4,
                        }}
                      >
                        {chain.iconUrl && (
                          <img
                            alt={chain.name ?? "Chain icon"}
                            src={chain.iconUrl}
                            style={{ width: 16, height: 16 }}
                          />
                        )}
                      </div>
                    )}
                    {chain?.name}
                  </button>

                  <button
                    className="btn btn-primary btn-sm"
                    onClick={openAccountModal}
                    type="button"
                    suppressHydrationWarning
                  >
                    {account.displayName}
                    {account.displayBalance ? ` (${account.displayBalance})` : ""}
                  </button>
                </div>
              );
            })()}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
};