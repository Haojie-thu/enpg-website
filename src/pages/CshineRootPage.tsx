import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Terminal,
  Cpu,
  Layers,
  Eye,
  Database,
  Check,
  Copy,
  Sparkles,
  FolderGit2,
  Play,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const CodeBlock: React.FC<{ code: string; title?: string }> = ({ code, title }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700/80 bg-slate-950 text-slate-100">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs font-mono text-slate-400">
        <span>{title || 'bash'}</span>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-slate-300 hover:text-cyan-300 hover:bg-slate-800 transition-colors"
          type="button"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-4 text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed text-cyan-100/95">
        <code>{code}</code>
      </pre>
    </div>
  );
};

export const CshineRootPage: React.FC = () => {
  const { t } = useApp();

  const modules = [
    {
      icon: Layers,
      title: t('CSHINE+ 完整 TGeo 几何', 'CSHINE+ Full TGeo Geometry'),
      desc: t(
        '内置 12 套 SSDT 望远镜（L1/L2 DSSD + 3×3 CsI）、4×4 LYSO γ 电磁量能器与 3×20（60 单元）塑闪中子阵列，全部通过零重叠检查。',
        'Includes 12 SSDT telescopes (L1/L2 DSSD + 3x3 CsI), 4x4 LYSO gamma EMC, and 3x20 (60-unit) curved neutron walls with zero-overlap verification.'
      ),
    },
    {
      icon: Cpu,
      title: t('Geant4 输运与参数化数字化', 'Geant4 Transport & Parameterized Digitization'),
      desc: t(
        '默认启用高精度低能中子库 QGSP_BIC_HP（G4NDL）；数字化层支持能量分辨展宽、中子步进级 Birks 光产额淬灭（MeVee）与 ToF 展宽。',
        'Uses QGSP_BIC_HP (G4NDL) for low-energy neutrons; digitizers apply energy/time smearing, step-level Birks light quenching (MeVee), and FairLink MC-truth.'
      ),
    },
    {
      icon: Sparkles,
      title: t('ImQMD + GEMINI 物理发生器集成', 'ImQMD + GEMINI Generator Integration'),
      desc: t(
        '打包课题组 ImQMD + GEMINI 混合模拟代码，并通过 CshineImqmdGenerator 直接将重离子碰撞末态核子/碎片注入 Geant4。',
        'Bundles ENPG ImQMD + GEMINI pipeline sources and injects heavy-ion collision events directly into Geant4 via CshineImqmdGenerator.'
      ),
    },
    {
      icon: Database,
      title: t('2024 RIBLL1 VME 原始二进制解包', '2024 RIBLL1 VME Binary Unpacking'),
      desc: t(
        '内置 CshineVmeSource 与 718 通道 2024 Mapping 参数表，直接解析 CAEN V775/V775N/V785 CBLT 二进制流并输出与模拟同构的 Digi 分支。',
        'Native CshineVmeSource with a 718-channel 2024 mapping table decodes CAEN V775/V775N/V785 CBLT streams into simulation-compatible Digi branches.'
      ),
    },
  ];

  const envAndBuildCmd = `# 1. 进入 ENPG 服务器 CSHINEROOT 仓库并加载环境
cd /nas/data/haojie/CSHINEROOT
source ./env.sh

# 2. CMake 配置与编译（首次或修改 C++ 源码后执行）
mkdir -p build && cd build
cmake ..
make -j8
cd ..

# 3. 生成 CSHINE+ 三套探测器 TGeo 几何（自动执行零重叠检查）
root -l -b -q geometry/create_cshine_plus_geo.C`;

  const singleTestCmd = `# 发射 20 个 50 MeV 质子指向 SSDT 望远镜（保存 GeoTracks 径迹）
root -l -b -q 'macro/run_single_test.C(2212, 50.0, 36.0, -20.0, 20, 4.0, "build/single_test")'

# 导出 VSCode 可直接预览的可视化产物（PNG + 交互式 3D HTML + 汇总 ROOT）
root -l -b -q 'macro/export_vis.C("build/single_test/single_sim.root", "build/single_test/single_par.root", "build/single_test")'`;

  const fullChainCmd = `# 1. 混合粒子（质子 + γ + 中子）全阵列 Geant4 模拟
root -l -b -q 'macro/run_sim.C(100, "build/sim.root", "build/par.root")'

# 2. 参数化数字化（SSD / Gamma / Neutron Digi）
root -l -b -q 'macro/run_digi.C("build/sim.root", "build/par.root", "build/digi.root")'

# 3. ImQMD + GEMINI 真实重离子碰撞事例驱动模拟
root -l -b -q 'macro/run_imqmd_sim.C("input/sample_imqmd_gemini_4evt.dat", 4, "build/imqmd_sim.root", "build/imqmd_par.root", kTRUE)'

# 4. 2024 VME 原始二进制流解包（可先用合成测试流自检）
root -l -b -q 'macro/make_sample_vme_bin.C("build/sample_2024.vme", 20)'
root -l -b -q 'macro/run_unpack_2024.C("build/sample_2024.vme", "par/mapping_2024.txt", "build/unpack.root", -1)'`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      {/* Back link */}
      <div>
        <Link
          to="/cshine"
          className="inline-flex items-center gap-2 text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t('返回 CSHINE 谱仪主页', 'Back to CSHINE Spectrometer')}</span>
        </Link>
      </div>

      {/* Header */}
      <header className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-mono text-cyan-700 dark:text-cyan-300">
          <FolderGit2 className="h-3.5 w-3.5" />
          <span>FairRoot v18.0.6 · Geant4 10.4.1 (QGSP_BIC_HP) · ENPG Server</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          {t('CSHINEROOT 简介与安装测试教程', 'CSHINEROOT Overview, Installation & Quickstart')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          {t(
            'CSHINEROOT 是基于 FairRoot 框架为 CSHINE / CSHINE+ 重离子谱仪打造的统一模拟、数字化与实验数据解包软件平台。它在底层打通了“ImQMD+GEMINI 理论输入 → Geant4 探测器响应 → 参数化数字化（Digi）”与“2024 RIBLL1 VME 原始二进制流解包（Digi）”两条流水线，使模拟与实测数据可以在同一口径下开展刻度、粒子鉴别（PID）与关联函数分析。',
            'CSHINEROOT is a unified FairRoot-based simulation, digitization, and raw-data unpacking framework for the CSHINE / CSHINE+ heavy-ion spectrometer. It bridges ImQMD+GEMINI Geant4 transport and 2024 RIBLL1 VME binary unpacking into a common Digi data model for consistent calibration, PID, and femtoscopy analysis.'
          )}
        </p>
      </header>

      {/* Core Capabilities */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Terminal className="h-5 w-5 text-cyan-500" />
          <span>{t('核心架构与模块特性', 'Core Architecture & Features')}</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {modules.map((m) => (
            <div key={m.title} className="rounded-2xl glass-panel p-5 space-y-2">
              <div className="flex items-center gap-2.5 text-cyan-600 dark:text-cyan-400 font-bold text-sm">
                <m.icon className="h-4 w-4 shrink-0" />
                <span>{m.title}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {m.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Step 1: Environment & Build */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500 text-xs font-bold text-white">
            1
          </span>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {t('环境准备与编译安装（ENPG 服务器）', 'Environment Setup & Build (ENPG Server)')}
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {t(
            'ENPG 研究服务器（Ubuntu 18.04）已预装与 CeeRoot 同源的 FairSoft (may18p1_root6) 与 FairRoot (v18.0.6) 环境，无需从零编译依赖。只需执行仓库自带的 env.sh 即可完成环境变量配置与编译：',
            'The ENPG server already provides pre-installed FairSoft (may18p1_root6) and FairRoot (v18.0.6). Simply source env.sh, build with CMake, and generate the CSHINE+ TGeo geometry files:'
          )}
        </p>
        <CodeBlock title="ENPG Server · Build & Geometry" code={envAndBuildCmd} />
      </section>

      {/* Step 2: Single-Particle Quick Test & VSCode Visualization */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500 text-xs font-bold text-white">
            2
          </span>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {t('初步测试：单粒子发射与 VSCode 可视化', 'Quick Test: Single-Particle Gun & VSCode Visualization')}
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {t(
            '使用单粒子测试接口可快速指定粒子 PDG（如 2212 质子、2112 中子、22 γ 光子）、动能（MeV）及发射方向（θ, φ），并一键导出适合 VSCode 远程直接查看的可视化结果：',
            'Use the single-particle macro to shoot protons (2212), neutrons (2112), or gammas (22) at any kinetic energy and angle, then export VSCode-ready visualization files:'
          )}
        </p>
        <CodeBlock title="Quick Single-Particle Test & Visualization" code={singleTestCmd} />
        <div className="rounded-xl glass-panel p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          <Eye className="h-5 w-5 text-cyan-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-semibold text-slate-900 dark:text-white">
              {t('VSCode 远程预览说明', 'Previewing in VSCode Remote-SSH')}
            </div>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                <code className="font-mono text-cyan-600 dark:text-cyan-400">build/single_test/cshine_layout_hits.png</code>
                {t('：四宫格高清静态图（XZ 俯视图、XY 正视图、探测器轮廓 + 粒子径迹 + 能量/光产额谱），在 VSCode 文件树中双击即可直接预览。', ': 4-panel static overview (XZ/XY projections, detector footprints, tracks & spectra) — click to preview directly in VSCode.')}
              </li>
              <li>
                <code className="font-mono text-cyan-600 dark:text-cyan-400">build/single_test/cshine_vis_3d.html</code>
                {t('：零依赖交互式 3D 页面，支持鼠标拖拽旋转与滚轮缩放查看探测器构型和粒子径迹。', ': standalone interactive 3D viewer (orbit & zoom) requiring no external CDN.')}
              </li>
              <li>
                <code className="font-mono text-cyan-600 dark:text-cyan-400">build/single_test/cshine_vis_summary.root</code>
                {t('：包含 FAIRGeom 几何与标准直方图，可配合 VSCode 的 ROOT File Viewer 插件浏览。', ': contains FAIRGeom and summary histograms for the VSCode ROOT File Viewer extension.')}
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Step 3: Full Pipeline (Sim -> Digi -> ImQMD -> 2024 Unpack) */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500 text-xs font-bold text-white">
            3
          </span>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {t('进阶流水线：数字化、ImQMD+GEMINI 与 2024 VME 解包', 'Full Pipeline: Digitization, ImQMD+GEMINI & 2024 Unpacking')}
          </h2>
        </div>
        <CodeBlock title="Full Simulation, ImQMD+GEMINI & 2024 Unpack" code={fullChainCmd} />
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
          <Play className="h-3.5 w-3.5 text-emerald-500" />
          <span>
            {t(
              '提示：以上全部宏已在 ENPG 服务器实测通过；若更新 C++ 代码遇到 NFS 时钟偏差警告，可删除对应模块 build/<module>/CMakeFiles/*.dir/*.o 后重新 make。',
              'Tip: All macros above are verified on the ENPG server. If NFS clock skew skips recompilation, remove the modified module .o files before running make.'
            )}
          </span>
        </div>
      </section>
    </div>
  );
};
