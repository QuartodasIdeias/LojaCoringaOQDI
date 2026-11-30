import React, { useState } from 'react';
import {
  Palette,
  Sliders,
  Type,
  Image as ImageIcon,
  Video,
  Download,
  Cloud,
  RefreshCw,
  Trash2,
  Check,
  Sparkles,
  ExternalLink,
  X,
  UploadCloud,
  ChevronRight,
  Eye
} from 'lucide-react';
import { apiRequest } from '../lib/api.js';

export const PRESET_OPTIONS = [
  {
    key: 'atelier',
    name: 'Atelier Minimalist',
    reference: 'Apple · SSENSE · COS',
    desc: 'Branco acetinado, preto profundo e tipografia editorial com respiro amplo.',
    colors: ['#0f172a', '#2563eb', '#f8fafc'],
    font: 'Plus Jakarta Sans',
    radius: '14px',
    bgStyle: 'mesh'
  },
  {
    key: 'cyber',
    name: 'Cyber Vanguard',
    reference: 'Nothing.tech · Balenciaga',
    desc: 'Dark mode cirúrgico, superfícies translúcidas e acentos ciano/neon.',
    colors: ['#38bdf8', '#a855f7', '#09090b'],
    font: 'Syne',
    radius: '8px',
    bgStyle: 'glass'
  },
  {
    key: 'urban',
    name: 'Urban Bold',
    reference: 'Nike · Gymshark · Supreme',
    desc: 'Alto contraste, energia marcante, cantos vivos e cortes de alta performance.',
    colors: ['#e11d48', '#f97316', '#ffffff'],
    font: 'Inter',
    radius: '4px',
    bgStyle: 'solid'
  },
  {
    key: 'organic',
    name: 'Organic Pure',
    reference: 'Glossier · Aesop · Ritual',
    desc: 'Tons terrosos aconchegantes, curvas suaves e estética natural botânica.',
    colors: ['#2d6a4f', '#d97706', '#fefae0'],
    font: 'Playfair Display',
    radius: '22px',
    bgStyle: 'noise'
  }
];

export function LiveThemeCustomizer({ settings, onUpdateSettings, onCatalogReload }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('presets'); // 'presets' | 'appearance' | 'branding' | 'export'
  const [saving, setSaving] = useState(false);
  const [cloudReceipt, setCloudReceipt] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const currentPreset = settings.theme_preset || 'atelier';

  function showMessage(msg) {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(''), 4000);
  }

  async function handleApplyPreset(presetKey) {
    setSaving(true);
    try {
      const res = await apiRequest('/api/admin/theme/apply-preset', {
        method: 'POST',
        body: JSON.stringify({ preset: presetKey })
      });
      if (res.settings) {
        onUpdateSettings(res.settings);
        showMessage(`Modelo "${presetKey.toUpperCase()}" aplicado com sucesso!`);
      }
    } catch (err) {
      showMessage('Erro ao aplicar modelo: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveField(key, value) {
    onUpdateSettings({ ...settings, [key]: value });
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify({ [key]: value })
      });
    } catch {
      // silencioso
    }
  }

  async function handleFileUpload(e, targetField) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result;
        const res = await apiRequest('/api/admin/upload', {
          method: 'POST',
          body: JSON.stringify({
            filename: file.name,
            data: base64,
            type: file.type.startsWith('video') ? 'video' : 'image'
          })
        });
        if (res.url) {
          handleSaveField(targetField, res.url);
          showMessage('Mídia enviada com sucesso!');
        }
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      showMessage('Falha no upload: ' + err.message);
      setUploading(false);
    }
  }

  async function handleCloudSync() {
    setSaving(true);
    try {
      const res = await apiRequest('/api/admin/export/cloud-sync', {
        method: 'POST',
        body: JSON.stringify({ provider: 'google-drive' })
      });
      setCloudReceipt(res);
      showMessage('Sincronização em nuvem gerada com sucesso!');
    } catch (err) {
      showMessage('Erro na sincronização: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleCatalogReset(mode) {
    const confirmText = mode === 'empty'
      ? 'Tem certeza que deseja zerar o catálogo? Todos os produtos e fotos serão removidos para deixar a loja limpa.'
      : 'Deseja restaurar os produtos modelo de demonstração?';
    if (!window.confirm(confirmText)) return;

    setSaving(true);
    try {
      const res = await apiRequest('/api/admin/catalog/reset', {
        method: 'POST',
        body: JSON.stringify({ mode })
      });
      showMessage(res.message || 'Catálogo atualizado!');
      if (onCatalogReload) onCatalogReload();
    } catch (err) {
      showMessage('Erro ao redefinir catálogo: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {/* Botão Flutuante Discreto e Elegante */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 left-6 z-40 flex items-center gap-2.5 rounded-full bg-zinc-900/90 hover:bg-zinc-900 text-white px-4 py-2.5 shadow-2xl border border-white/20 backdrop-blur-md transition hover:scale-105 active:scale-95 text-xs font-semibold"
      >
        <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        <Palette className="h-4 w-4 text-cyan-400" />
        <span>Aparência & Modelos</span>
      </button>

      {/* Drawer Lateral Deslizante */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs transition-opacity animate-fade-in">
          <div className="relative w-full max-w-md bg-zinc-950 text-zinc-100 border-l border-white/15 h-full flex flex-col shadow-2xl overflow-hidden">
            {/* Header do Drawer */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-zinc-900/60 backdrop-blur-md">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <Sliders className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight">Editor Visual & Modelos</h3>
                  <p className="text-[11px] text-zinc-400">Personalize a identidade da loja em tempo real</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Notificação Toast Interna */}
            {feedbackMsg && (
              <div className="mx-4 mt-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 px-3.5 py-2 text-xs text-cyan-300 flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>{feedbackMsg}</span>
              </div>
            )}

            {/* Abas de Navegação */}
            <div className="flex border-b border-white/10 bg-zinc-900/30 text-xs px-2 pt-2">
              {[
                { id: 'presets', label: 'Modelos Rápidos', icon: Sparkles },
                { id: 'appearance', label: 'Cores & Estilo', icon: Palette },
                { id: 'branding', label: 'Logo & Mídia', icon: ImageIcon },
                { id: 'export', label: 'Nuvem & Exportar', icon: Cloud }
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 border-b-2 font-medium transition ${
                      active
                        ? 'border-cyan-400 text-cyan-400 font-bold bg-white/5'
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Conteúdo das Abas com Scroll */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6 text-xs">
              {/* ABA 1: MODELOS RÁPIDOS */}
              {activeTab === 'presets' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Modelos Padrão Prontos</h4>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      Troque o tema inteiro com um clique inspirado nos maiores sites do mundo.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {PRESET_OPTIONS.map((p) => {
                      const isSelected = currentPreset === p.key;
                      return (
                        <div
                          key={p.key}
                          onClick={() => handleApplyPreset(p.key)}
                          className={`relative rounded-2xl border p-4 cursor-pointer transition hover:border-cyan-400/60 ${
                            isSelected
                              ? 'border-cyan-400 bg-cyan-950/20 ring-1 ring-cyan-400'
                              : 'border-white/10 bg-zinc-900/40 hover:bg-zinc-900/80'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <div className="font-bold text-sm text-zinc-100 flex items-center gap-2">
                                {p.name}
                                {isSelected && (
                                  <span className="inline-flex items-center gap-1 text-[10px] bg-cyan-500/20 text-cyan-300 font-bold px-2 py-0.5 rounded-full border border-cyan-500/30">
                                    <Check className="h-3 w-3" /> Ativo
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-cyan-400/90 font-mono-tech mt-0.5">
                                Ref: {p.reference}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {p.colors.map((c, i) => (
                                <span
                                  key={i}
                                  className="h-4 w-4 rounded-full border border-white/20 shadow-xs"
                                  style={{ backgroundColor: c }}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-[11px] text-zinc-400">{p.desc}</p>
                          <div className="mt-3 flex items-center justify-between text-[10px] text-zinc-500 border-t border-white/5 pt-2">
                            <span>Fonte: <strong className="text-zinc-300">{p.font}</strong></span>
                            <span>Bordas: <strong className="text-zinc-300">{p.radius}</strong></span>
                            <span>Fundo: <strong className="text-zinc-300">{p.bgStyle}</strong></span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ABA 2: CORES & ESTILO */}
              {activeTab === 'appearance' && (
                <div className="space-y-5">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Tokens de Cores Globais</h4>
                    <p className="text-[11px] text-zinc-500 mt-0.5">Defina as cores principais do tema.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/10 bg-zinc-900/50 p-3 space-y-1.5">
                      <label className="text-[11px] font-semibold text-zinc-300">Cor Primária</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={settings.theme_primary_color || '#0f172a'}
                          onChange={(e) => handleSaveField('theme_primary_color', e.target.value)}
                          className="h-7 w-7 rounded-lg border-0 bg-transparent cursor-pointer"
                        />
                        <span className="font-mono-tech text-[11px] text-zinc-400">{settings.theme_primary_color || '#0f172a'}</span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-zinc-900/50 p-3 space-y-1.5">
                      <label className="text-[11px] font-semibold text-zinc-300">Cor de Destaque</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={settings.theme_accent_color || '#2563eb'}
                          onChange={(e) => handleSaveField('theme_accent_color', e.target.value)}
                          className="h-7 w-7 rounded-lg border-0 bg-transparent cursor-pointer"
                        />
                        <span className="font-mono-tech text-[11px] text-zinc-400">{settings.theme_accent_color || '#2563eb'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Estilo do Fundo */}
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold text-zinc-300">Estilo de Plano de Fundo</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'mesh', label: 'Mesh Gradiente Fluido' },
                        { id: 'glass', label: 'Vidro / Glassmorphism' },
                        { id: 'solid', label: 'Sólido Minimalista' },
                        { id: 'noise', label: 'Textura Suave' }
                      ].map((bg) => (
                        <button
                          key={bg.id}
                          type="button"
                          onClick={() => handleSaveField('theme_bg_style', bg.id)}
                          className={`p-2.5 rounded-xl border text-left font-medium transition ${
                            (settings.theme_bg_style || 'mesh') === bg.id
                              ? 'border-cyan-400 bg-cyan-950/20 text-cyan-300'
                              : 'border-white/10 bg-zinc-900/40 text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {bg.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tipografia */}
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold text-zinc-300">Família Tipográfica</label>
                    <select
                      value={settings.theme_font_family || 'Plus Jakarta Sans'}
                      onChange={(e) => handleSaveField('theme_font_family', e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-xs text-zinc-100"
                    >
                      <option value="Plus Jakarta Sans">Plus Jakarta Sans (Moderna & Equilibrada)</option>
                      <option value="Inter">Inter (Ultra Legível & Técnica)</option>
                      <option value="Syne">Syne (Vanguarda & Arrojada)</option>
                      <option value="Playfair Display">Playfair Display (Editorial & Clássica)</option>
                    </select>
                  </div>

                  {/* Raio de Bordas */}
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold text-zinc-300">Estilo de Bordas dos Cards</label>
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { id: '0px', label: '0px (Reto)' },
                        { id: '8px', label: '8px (Leve)' },
                        { id: '14px', label: '14px (Ideal)' },
                        { id: '24px', label: '24px (Pílula)' }
                      ].map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => handleSaveField('theme_border_radius', r.id)}
                          className={`py-2 rounded-xl border text-center font-medium transition ${
                            (settings.theme_border_radius || '14px') === r.id
                              ? 'border-cyan-400 bg-cyan-950/20 text-cyan-300'
                              : 'border-white/10 bg-zinc-900/40 text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 3: BRANDING & MÍDIA */}
              {activeTab === 'branding' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Identidade da Marca</h4>
                    <p className="text-[11px] text-zinc-500 mt-0.5">Logomarca, slogan e mídia principal do Hero.</p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[11px] font-semibold text-zinc-300">Nome da Loja</label>
                      <input
                        type="text"
                        value={settings.store_name || ''}
                        onChange={(e) => handleSaveField('store_name', e.target.value)}
                        placeholder="Nome da sua loja"
                        className="mt-1 w-full rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-zinc-300">Slogan / Tagline</label>
                      <input
                        type="text"
                        value={settings.store_tagline || ''}
                        onChange={(e) => handleSaveField('store_tagline', e.target.value)}
                        placeholder="Ex: Design arrojado e produtos selecionados"
                        className="mt-1 w-full rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-xs"
                      />
                    </div>

                    {/* Upload de Logomarca */}
                    <div className="rounded-xl border border-white/10 bg-zinc-900/40 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-zinc-300">Logomarca</label>
                        {settings.store_logo_url && (
                          <img src={settings.store_logo_url} alt="Logo" className="h-6 w-auto max-w-[80px] object-contain rounded" />
                        )}
                      </div>
                      <input
                        type="text"
                        value={settings.store_logo_url || ''}
                        onChange={(e) => handleSaveField('store_logo_url', e.target.value)}
                        placeholder="/media/brand/logo.png ou link externo"
                        className="w-full rounded-xl border border-white/15 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300"
                      />
                      <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/5 py-2 cursor-pointer hover:bg-white/10 transition">
                        <UploadCloud className="h-4 w-4 text-cyan-400" />
                        <span className="text-[11px] text-zinc-300">Upload de Arquivo de Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFileUpload(e, 'store_logo_url')}
                        />
                      </label>
                    </div>

                    {/* Hero Media (Foto ou Vídeo) */}
                    <div className="rounded-xl border border-white/10 bg-zinc-900/40 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-zinc-300">Mídia do Banner Hero (Foto ou Vídeo)</label>
                        <select
                          value={settings.hero_media_type || 'image'}
                          onChange={(e) => handleSaveField('hero_media_type', e.target.value)}
                          className="rounded-lg border border-white/15 bg-zinc-900 px-2 py-1 text-[11px]"
                        >
                          <option value="image">Foto</option>
                          <option value="video">Vídeo</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        value={settings.hero_media_url || ''}
                        onChange={(e) => handleSaveField('hero_media_url', e.target.value)}
                        placeholder="URL de imagem ou vídeo MP4/WebM"
                        className="w-full rounded-xl border border-white/15 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300"
                      />
                      <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/5 py-2 cursor-pointer hover:bg-white/10 transition">
                        {settings.hero_media_type === 'video' ? <Video className="h-4 w-4 text-purple-400" /> : <ImageIcon className="h-4 w-4 text-cyan-400" />}
                        <span className="text-[11px] text-zinc-300">Upload de {settings.hero_media_type === 'video' ? 'Vídeo' : 'Foto'}</span>
                        <input
                          type="file"
                          accept={settings.hero_media_type === 'video' ? 'video/*' : 'image/*'}
                          className="hidden"
                          onChange={(e) => handleFileUpload(e, 'hero_media_url')}
                        />
                      </label>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-zinc-300">Título do Hero</label>
                      <input
                        type="text"
                        value={settings.hero_headline || ''}
                        onChange={(e) => handleSaveField('hero_headline', e.target.value)}
                        placeholder="Ex: Coleção Exclusiva 2026"
                        className="mt-1 w-full rounded-xl border border-white/15 bg-zinc-900 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ABA 4: EXPORTAÇÃO & NUVEM & ZERAR */}
              {activeTab === 'export' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Exportação Universal & Nuvem</h4>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      Baixe as configurações ou sincronize com o Google Drive e armazenamentos em nuvem.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {/* Baixar Configurações */}
                    <a
                      href="/api/admin/export/store-config.json"
                      download="store-config.json"
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-zinc-900/60 p-3 hover:bg-zinc-900 transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <Download className="h-4 w-4 text-emerald-400" />
                        <div>
                          <div className="font-semibold text-zinc-200">Exportar Configurações (.json)</div>
                          <div className="text-[10px] text-zinc-500">Tema, cores, fontes, banners e textos</div>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-zinc-500" />
                    </a>

                    {/* Baixar Catálogo */}
                    <a
                      href="/api/admin/export/catalog.json"
                      download="catalog-export.json"
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-zinc-900/60 p-3 hover:bg-zinc-900 transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <Download className="h-4 w-4 text-blue-400" />
                        <div>
                          <div className="font-semibold text-zinc-200">Exportar Catálogo (.json)</div>
                          <div className="text-[10px] text-zinc-500">Produtos, fotos, vídeos, estoque e preços</div>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-zinc-500" />
                    </a>

                    {/* Sincronizar Google Drive */}
                    <button
                      type="button"
                      onClick={handleCloudSync}
                      disabled={saving}
                      className="w-full flex items-center justify-between rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-3 text-left hover:bg-cyan-950/30 transition text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <Cloud className="h-4 w-4 text-cyan-400" />
                        <div>
                          <div className="font-semibold text-cyan-300">Sincronizar com Google Drive / Nuvem</div>
                          <div className="text-[10px] text-cyan-400/80">Gera link para backup e compartilhamento</div>
                        </div>
                      </div>
                      <ExternalLink className="h-4 w-4 text-cyan-400" />
                    </button>

                    {/* Card de link compartilhado se gerado */}
                    {cloudReceipt && (
                      <div className="rounded-xl border border-cyan-500/40 bg-zinc-900 p-3 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-bold text-cyan-400">
                          <span>Status: {cloudReceipt.status}</span>
                          <span className="text-zinc-500">{cloudReceipt.provider}</span>
                        </div>
                        <input
                          type="text"
                          readOnly
                          value={cloudReceipt.share_link}
                          className="w-full rounded-lg border border-white/10 bg-black/60 px-2 py-1 text-[11px] text-zinc-300 font-mono-tech select-all"
                        />
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(cloudReceipt.share_link);
                              showMessage('Link do Google Drive copiado para a área de transferência!');
                            }}
                            className="text-[10px] bg-cyan-500 text-zinc-950 font-bold px-2.5 py-1 rounded-md hover:bg-cyan-400 transition"
                          >
                            Copiar Link
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* ZERAR CATÁLOGO / MODELO LIMPO */}
                  <div className="mt-8 pt-4 border-t border-white/10 space-y-3">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                        <Trash2 className="h-3.5 w-3.5" /> Estado Zerado (Clean-Slate)
                      </h4>
                      <p className="text-[11px] text-zinc-500 mt-0.5">
                        Inicie com a loja zerada para cadastrar seus próprios produtos, ou recarregue demonstrações.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleCatalogReset('empty')}
                        disabled={saving}
                        className="py-2.5 px-3 rounded-xl border border-rose-500/30 bg-rose-950/20 text-rose-300 hover:bg-rose-950/40 font-semibold transition text-center"
                      >
                        Zerar Catálogo (Limpar)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCatalogReset('seed')}
                        disabled={saving}
                        className="py-2.5 px-3 rounded-xl border border-white/15 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 font-semibold transition text-center"
                      >
                        Restaurar Amostras
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Rodapé do Drawer */}
            <div className="p-4 border-t border-white/10 bg-zinc-900/60 backdrop-blur-md flex items-center justify-between text-[11px] text-zinc-400">
              <span className="flex items-center gap-1">
                Modelo: <strong className="text-cyan-400 capitalize">{currentPreset}</strong>
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="bg-white text-zinc-950 px-4 py-1.5 rounded-full font-bold hover:bg-zinc-200 transition"
              >
                Concluir
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
