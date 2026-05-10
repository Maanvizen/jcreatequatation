import React, { useState, useMemo } from "react";

const CostTable = ({ initialItems, exchangeRate }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [items, setItems] = useState(() =>
    initialItems.map((item, idx) => ({ ...item, id: `init_${idx}` })),
  );

  const handleAddRow = () => {
    const newRowId = `row_${Date.now()}`;
    setItems([
      {
        id: newRowId,
        item: "",
        material: "",
        finish: "",
        qty: "1",
        steel_usd: "",
        steel_jpy: "",
        alu_usd: "",
        alu_jpy: "",
      },
      ...items,
    ]);
  };

  const handleDeleteRow = (rowId) => {
    setItems(items.filter((row) => row.id !== rowId));
  };

  const handleRowChange = (rowId, field, value) => {
    setItems(
      items.map((row) => (row.id === rowId ? { ...row, [field]: value } : row)),
    );
  };

  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;
    return items.filter(
      (item) =>
        (item.item || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.material || "").toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [items, searchTerm]);

  const totals = useMemo(() => {
    let steelUsd = 0;
    let steelJpy = 0;
    let aluUsd = 0;
    let aluJpy = 0;

    filteredItems.forEach((row) => {
      const qty = parseFloat(row.qty) || 0;

      let sUsd = parseFloat(row.steel_usd) || 0;
      let sJpy = parseFloat(row.steel_jpy) || 0;
      let aUsd = parseFloat(row.alu_usd) || 0;
      let aJpy = parseFloat(row.alu_jpy) || 0;

      if (row.steel_usd && row.steel_usd !== "-" && !isNaN(row.steel_usd)) {
        sJpy = Math.round(sUsd * exchangeRate);
      }
      if (row.alu_usd && row.alu_usd !== "-" && !isNaN(row.alu_usd)) {
        aJpy = Math.round(aUsd * exchangeRate);
      }

      steelUsd += sUsd * qty;
      steelJpy += sJpy * qty;
      aluUsd += aUsd * qty;
      aluJpy += aJpy * qty;
    });

    return {
      steelUsd,
      steelJpy: Math.round(steelUsd * exchangeRate),
      aluUsd,
      aluJpy: Math.round(aluUsd * exchangeRate),
    };
  }, [filteredItems, exchangeRate]);

  return (
    <div className="flex flex-col h-full w-full relative print:block print:h-auto">
      {/* Title Bar - fixed at top, never scrolls */}
      <div className="p-[5px] border-b border-slate-200 flex justify-between items-center bg-white flex-wrap gap-4 shrink-0 z-40 shadow-sm print:hidden">
        <h2 className="text-lg font-bold text-slate-800">原価一覧</h2>
        <div className="flex items-center gap-4">
          <button
            onClick={handleAddRow}
            className="flex items-center gap-2 bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 py-2 rounded-none font-semibold transition-colors border border-blue-200 shadow-sm focus:ring-2 focus:ring-blue-400"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M12 4v16m8-8H4"
              />
            </svg>
            行を追加
          </button>

          <div className="relative">
            <input
              type="text"
              placeholder="項目または材質を検索..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-slate-300 rounded-none text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50 w-72 transition-all shadow-sm"
            />
            <svg
              className="w-5 h-5 text-slate-400 absolute left-3 top-2.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>
      </div>

      <div
        className="overflow-auto w-full flex-1 bg-white relative print:overflow-visible print:h-auto print:pb-0"
        style={{ overflowY: "auto" }}
      >
        <table className="w-full text-left border-separate border-spacing-0 min-w-max print:min-w-0 print:w-full print:text-[11px]">
          <thead
            className="sticky top-0 z-30 bg-slate-100 print:shadow-none print:static print:bg-[#dbeafe]"
            style={{ position: "sticky", top: 0 }}
          >
            <tr className="text-slate-600 text-xs font-bold uppercase tracking-wider relative print:text-[10px] print:text-[#1e3a5f]">
              <th
                className="p-0 border-b border-r border-slate-300 whitespace-nowrap align-middle text-center w-12 print:border-[#94a3b8] print:py-1"
                rowSpan="2"
              >
                No.
              </th>
              <th
                className="p-0 border-b border-slate-300 whitespace-nowrap align-middle text-center print:border-[#94a3b8] print:py-1 print:px-1"
                rowSpan="2"
              >
                項目 (Item)
              </th>
              <th
                className="p-0 border-b border-slate-300 whitespace-nowrap align-middle text-center print:border-[#94a3b8] print:py-1 print:px-1"
                rowSpan="2"
              >
                材質 (Material)
              </th>
              <th
                className="p-0 border-b border-slate-300 whitespace-nowrap align-middle text-center print:border-[#94a3b8] print:py-1 print:px-1"
                rowSpan="2"
              >
                仕上げ (Finish)
              </th>
              <th
                className="p-0 border-b border-slate-300 text-center whitespace-nowrap align-middle print:border-[#94a3b8] print:py-1"
                rowSpan="2"
              >
                数量 (Qty)
              </th>
              <th
                colSpan="2"
                className="px-2 py-2 border-b border-l border-slate-300 text-center bg-blue-50 sm:bg-blue-50/70 whitespace-nowrap print:border-[#94a3b8] print:py-1"
              >
                スチール工場単価 (Steel)
              </th>
              <th
                colSpan="2"
                className="px-2 py-2 border-b border-l border-slate-300 text-center bg-indigo-50 sm:bg-indigo-50/70 whitespace-nowrap border-r print:border-[#94a3b8] print:py-1"
              >
                アルミ工場単価 (Aluminum)
              </th>
              <th
                className="p-0 border-b border-slate-300 bg-slate-100 text-center w-16 print:hidden"
                rowSpan="2"
              >
                操作
              </th>
            </tr>
            <tr className="bg-slate-50 text-slate-500 text-xs font-semibold print:bg-[#dbeafe] print:text-[#1e3a5f]">
              <th className="py-1 border-b border-l border-slate-300 text-center bg-blue-50/60 text-slate-600 print:border-[#94a3b8] print:py-1">
                単価 ($)
              </th>
              <th className="py-1 border-b border-slate-300 text-center bg-blue-50/60 text-blue-700 print:border-[#94a3b8] print:py-1">
                単価 (¥)
              </th>
              <th className="py-1 border-b border-l border-slate-300 text-center bg-indigo-50/60 text-slate-600 print:border-[#94a3b8] print:py-1">
                単価 ($)
              </th>
              <th className="p-0 border-b border-r border-slate-300 text-center bg-indigo-50/60 text-indigo-700 print:border-[#94a3b8] print:py-1">
                単価 (¥)
              </th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-slate-100 relative z-0 bg-white print:divide-slate-300">
            {filteredItems.map((row, idx) => {
              let steelJpyStr = row.steel_jpy;
              if (
                row.steel_usd &&
                row.steel_usd !== "-" &&
                !isNaN(row.steel_usd)
              ) {
                const calculated = Math.round(row.steel_usd * exchangeRate);
                steelJpyStr = calculated;
              } else if (
                row.steel_jpy &&
                row.steel_jpy !== "-" &&
                !isNaN(row.steel_jpy)
              ) {
                steelJpyStr = Number(row.steel_jpy);
              }

              let aluJpyStr = row.alu_jpy;
              if (row.alu_usd && row.alu_usd !== "-" && !isNaN(row.alu_usd)) {
                const calculated = Math.round(row.alu_usd * exchangeRate);
                aluJpyStr = calculated;
              } else if (
                row.alu_jpy &&
                row.alu_jpy !== "-" &&
                !isNaN(row.alu_jpy)
              ) {
                aluJpyStr = Number(row.alu_jpy);
              }

              return (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50 transition-colors duration-150 ease-in-out group print:bg-white print:hover:bg-white"
                >
                  <td className="px-2 py-2 border-r border-slate-100 text-center font-semibold text-slate-400 bg-slate-50/20 print:border-[#94a3b8] print:bg-white print:text-[#1e293b] print:py-1">
                    {idx + 1}
                  </td>
                  <td className="px-3 py-2 border-r border-slate-100 min-w-[140px] print:border-[#94a3b8] print:py-1 print:px-1 print:min-w-0 print:max-w-[80px] print:whitespace-normal print:break-all">
                    <input
                      type="text"
                      value={row.item}
                      onChange={(e) =>
                        handleRowChange(row.id, "item", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-transparent hover:border-slate-200 rounded-none focus:bg-white focus:border-blue-500 outline-none transition-colors bg-transparent font-medium text-slate-800"
                      placeholder="項目を入力"
                    />
                  </td>
                  <td className="px-3 py-2 border-r border-slate-100 min-w-[140px] print:border-[#94a3b8] print:py-1 print:px-1 print:min-w-0 print:max-w-[80px] print:whitespace-normal print:break-all">
                    <select
                      value={row.material}
                      onChange={(e) =>
                        handleRowChange(row.id, "material", e.target.value)
                      }
                      className="w-full px-2 py-2 border border-transparent hover:border-slate-200 rounded-none focus:bg-white focus:border-blue-500 outline-none transition-colors bg-transparent text-sm text-slate-700"
                    >
                      <option value="">- 材質を選択 -</option>
                      <option value="高耐食メッキ鋼板t1.5">
                        高耐食メッキ鋼板t1.5
                      </option>
                      <option value="AL2.0">AL2.0</option>
                      <option value="AL2.5">AL2.5</option>
                      <option value="AL3.0">AL3.0</option>
                      <option value="st1.5">st1.5</option>
                      <option value="4ミリ">4ミリ</option>
                      <option value="1ミリ">1ミリ</option>
                      <option value="0.8">0.8</option>
                      <option value="大型">大型</option>
                      <option value="中型">中型</option>
                      <option value="小型">小型</option>
                      <option value="＠150">＠150</option>
                      <option value="＠170">＠170</option>
                      <option value="ア80">ア80</option>
                      <option value="特注">特注</option>
                      <option value="M8">M8</option>
                      <option value="M10">M10</option>
                      <option value="M12">M12</option>
                      <option value="M16">M16</option>
                      <option value="3分">3分</option>
                    </select>
                  </td>
                  <td className="px-3 py-2 border-r border-slate-100 min-w-[160px] print:border-[#94a3b8] print:py-1 print:px-1 print:min-w-0 print:max-w-[80px] print:whitespace-normal print:break-all">
                    <select
                      value={row.finish}
                      onChange={(e) =>
                        handleRowChange(row.id, "finish", e.target.value)
                      }
                      className="w-full px-2 py-2 border border-transparent hover:border-slate-200 rounded-none focus:bg-white focus:border-blue-500 outline-none transition-colors bg-transparent text-xs text-slate-700"
                    >
                      <option value="">- 仕上げを選択 -</option>
                      <option value="片面粉体焼付">片面粉体焼付</option>
                      <option value="両面粉体焼付">両面粉体焼付</option>
                      <option value="粉体焼付">粉体焼付</option>
                      <option value="メッキ鋼板">メッキ鋼板</option>
                      <option value="素地">素地</option>
                      <option value="素地＋内部焼付">素地＋内部焼付</option>
                      <option value="フッ素焼付">フッ素焼付</option>
                      <option value="アルミマットシルバー">
                        アルミマットシルバー
                      </option>
                      <option value="木目調">木目調</option>
                      <option value="アルミフッ素">アルミフッ素</option>
                      <option value="ステンレス">ステンレス</option>
                      <option value="ブロンズ">ブロンズ</option>
                      <option value="ガルバリウム">ガルバリウム</option>
                      <option value="Φ100㎜以内">Φ100㎜以内</option>
                      <option value="Φ100㎜～Φ300㎜">Φ100㎜～Φ300㎜</option>
                      <option value="シルバー">シルバー</option>
                      <option value="電解着色">電解着色</option>
                      <option value="R加工">R加工</option>
                      <option value="ねじり加工">ねじり加工</option>
                      <option value="溶融亜鉛メッキ">溶融亜鉛メッキ</option>
                      <option value="ZAM素地">ZAM素地</option>
                      <option value="SUS">SUS</option>
                      <option value="20フィート">20フィート</option>
                      <option value="40フィート">40フィート</option>
                      <option value="2トン車（ｋｍ以内）">
                        2トン車（ｋｍ以内）
                      </option>
                      <option value="４トン車（ｋｍ以内）">
                        ４トン車（ｋｍ以内）
                      </option>
                      <option value="ユニック4トン車">ユニック4トン車</option>
                      <option value="10トン車（ｋｍ以内）">
                        10トン車（ｋｍ以内）
                      </option>
                    </select>
                  </td>
                  <td className="px-3 py-2 border-r border-slate-100 w-24 print:border-[#94a3b8] print:py-1 print:text-right">
                    <input
                      type="text"
                      value={row.qty}
                      onChange={(e) =>
                        handleRowChange(row.id, "qty", e.target.value)
                      }
                      className="w-full px-2 py-2 border border-transparent hover:border-slate-200 rounded-none focus:bg-white focus:border-blue-500 outline-none text-right transition-colors bg-transparent text-slate-700"
                      placeholder="数量"
                    />
                  </td>
                  <td className="px-3 py-2 border-r border-slate-100 bg-blue-50/10 w-28 group-hover:bg-blue-50/40 transition-colors print:border-[#94a3b8] print:bg-white print:py-1">
                    <div className="flex items-center">
                      <span className="text-slate-400 mr-1 print:text-[#1e293b]">
                        $
                      </span>
                      <input
                        type="text"
                        value={row.steel_usd}
                        onChange={(e) =>
                          handleRowChange(row.id, "steel_usd", e.target.value)
                        }
                        className="w-full px-2 py-2 border border-transparent hover:border-slate-200 rounded-none focus:bg-white focus:border-blue-500 outline-none text-right transition-colors bg-transparent text-slate-700"
                        placeholder="0.00"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-2 border-r border-slate-100 bg-blue-50/10 font-bold text-blue-700 text-right align-middle group-hover:bg-blue-50/40 transition-colors w-32 print:border-[#94a3b8] print:bg-white print:text-[#1e293b] print:py-1">
                    {steelJpyStr && steelJpyStr !== "-"
                      ? `¥${steelJpyStr.toLocaleString()}`
                      : "-"}
                  </td>
                  <td className="px-3 py-2 border-r border-slate-100 bg-indigo-50/10 w-28 group-hover:bg-indigo-50/40 transition-colors print:border-[#94a3b8] print:bg-white print:py-1">
                    <div className="flex items-center">
                      <span className="text-slate-400 mr-1 print:text-[#1e293b]">
                        $
                      </span>
                      <input
                        type="text"
                        value={row.alu_usd}
                        onChange={(e) =>
                          handleRowChange(row.id, "alu_usd", e.target.value)
                        }
                        className="w-full px-2 py-2 border border-transparent hover:border-slate-200 rounded-none focus:bg-white focus:border-blue-500 outline-none text-right transition-colors bg-transparent text-slate-700"
                        placeholder="0.00"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-2 border-r border-slate-100 bg-indigo-50/10 font-bold text-indigo-700 text-right align-middle group-hover:bg-indigo-50/40 transition-colors w-32 print:border-[#94a3b8] print:bg-white print:text-[#1e293b] print:py-1">
                    {aluJpyStr && aluJpyStr !== "-"
                      ? `¥${aluJpyStr.toLocaleString()}`
                      : "-"}
                  </td>
                  <td className="px-4 py-2 align-middle text-center print:hidden">
                    <button
                      onClick={() => handleDeleteRow(row.id)}
                      className="p-2 bg-white text-slate-300 hover:bg-red-50 hover:text-red-500 rounded-full shadow-sm border border-slate-200 hover:border-red-200 transition-all opacity-40 group-hover:opacity-100 focus:opacity-100"
                      title="行を削除"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="sticky bottom-0 z-30 bg-slate-50 print:shadow-none print:static print:bg-[#dbeafe]">
            <tr className="font-bold text-slate-800 tracking-wider h-14 print:text-[11px] print:text-[#1e3a5f]">
              <td
                colSpan="5"
                className="px-2 py-2 text-center border-r-2 border-t-2 border-slate-300 print:border-[#94a3b8] print:py-1"
              >
                <span className="bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-none text-sm font-black print:bg-transparent print:text-[#1e3a5f] print:p-0 print:text-[11px]">
                  合計 (TOTAL)
                </span>
              </td>
              <td className="px-2 py-2 border-r border-t-2 border-slate-300 bg-blue-100/50 text-center w-28 text-slate-700 print:border-[#94a3b8] print:bg-transparent print:py-1 print:text-[#1e293b]">
                $
                {totals.steelUsd.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </td>
              <td className="px-2 py-2 border-r border-t-2 border-slate-300 bg-blue-200/40 text-blue-800 text-center w-32 border-l border-slate-300 print:border-[#94a3b8] print:bg-transparent print:py-1 print:text-[#1e293b]">
                ¥{totals.steelJpy.toLocaleString()}
              </td>
              <td className="px-2 py-2 border-r border-t-2 border-slate-300 bg-indigo-100/50 text-center w-28 text-slate-700 border-l border-slate-300 print:border-[#94a3b8] print:bg-transparent print:py-1 print:text-[#1e293b]">
                $
                {totals.aluUsd.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </td>
              <td className="px-2 py-2 border-r border-t-2 border-slate-300 bg-indigo-200/40 text-indigo-800 text-center w-32 border-l border-slate-300 print:border-[#94a3b8] print:bg-transparent print:py-1 print:text-[#1e293b]">
                ¥{totals.aluJpy.toLocaleString()}
              </td>
              <td className="bg-slate-100 border-t-2 border-slate-300 print:hidden"></td>
            </tr>
          </tfoot>
        </table>
        {filteredItems.length === 0 && (
          <div className="p-12 text-center border-t border-slate-100 print:hidden">
            <svg
              className="w-12 h-12 text-slate-300 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-slate-500 font-medium text-lg">
              データが見つかりませんでした。
            </p>
            <p className="text-slate-400 text-sm mt-1">
              別の検索語をお試しください。
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CostTable;
