import { useState } from 'react';
import { motion } from 'framer-motion';
import { Backpack, Flower2, Lock, X } from 'lucide-react';
import { getInventorySummary } from '../../systems/CollectibleManager';

export default function Inventory({ collectedItems, onOpenCollectible, onClose }) {
  const [tab, setTab] = useState('all'); // 'all' | 'flowers'
  const summary = getInventorySummary(collectedItems);
  const displayItems = tab === 'flowers' ? summary.flowers : summary.items;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#172747]/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[84vh] overflow-y-auto rounded-[32px] p-6 sm:p-8 glass-sky text-[#172747]"
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <Backpack className="w-5 h-5 text-[#C76D8A]" />
            <h2 className="font-serif-display text-3xl font-semibold">
              Backpack ({summary.collectedCount}/{summary.totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/70 cursor-pointer"
            aria-label="Close inventory"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs: All Collectibles vs Flower Collection Book */}
        <div className="inline-flex p-1 rounded-full bg-white/75 border border-white mb-6">
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
              tab === 'all' ? 'bg-[#172747] text-white' : 'text-[#4D5E78]'
            }`}
          >
            All Collectibles
          </button>
          <button
            type="button"
            onClick={() => setTab('flowers')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5 ${
              tab === 'flowers' ? 'bg-[#ECAFC3] text-[#172747]' : 'text-[#4D5E78]'
            }`}
          >
            <Flower2 className="w-3.5 h-3.5" />
            <span>Flower Collection Book</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {displayItems.map((item) => {
            const isReadable =
              item.collected && (item.id === 'secret_letter' || item.id === 'special_bouquet');

            const CardTag = isReadable ? 'button' : 'div';
            return (
              <CardTag
                key={item.id}
                type={isReadable ? 'button' : undefined}
                onClick={isReadable ? () => onOpenCollectible?.(item.id) : undefined}
                className={`rounded-2xl p-4 border text-left transition-all ${
                  item.collected
                    ? isReadable
                      ? 'bg-white/95 border-[#ECAFC3] shadow-sm hover:-translate-y-0.5 cursor-pointer'
                      : 'bg-white/88 border-white shadow-sm'
                    : 'bg-white/40 border-white/50 opacity-65'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border border-black/5"
                    style={{ backgroundColor: item.collected ? `${item.color}44` : '#E2E8F0' }}
                  >
                    {item.collected ? item.emoji : <Lock className="w-4 h-4 text-[#64748B]" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm text-[#172747]">
                        {item.collected ? item.name : 'Undiscovered'}
                      </h3>
                    </div>
                    <p className="text-[11px] text-[#6B7A90] mb-1">{item.area}</p>
                    <p className="text-xs text-[#4D5E78]">
                      {item.collected ? item.description : 'Explore this area to collect.'}
                    </p>
                    {isReadable && (
                      <p className="text-[11px] font-semibold text-[#9E566E] mt-1.5">
                        {item.id === 'secret_letter' ? 'Tap to read letter 💌' : 'Tap to read bouquet note 💐'}
                      </p>
                    )}
                    {item.collected && tab === 'flowers' && (
                      <p className="font-handwritten text-lg text-[#9E566E] mt-1.5">
                        “{item.flowerNote}”
                      </p>
                    )}
                  </div>
                </div>
              </CardTag>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
