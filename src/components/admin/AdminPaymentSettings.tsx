import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Save, Eye, EyeOff, ToggleLeft, ToggleRight, QrCode, Building2, Wallet, CreditCard, Smartphone } from 'lucide-react';
import { toast } from 'sonner';

interface PaymentSetting {
  id: string;
  gateway: string;
  is_enabled: boolean;
  config: Record<string, string>;
  updated_at: string;
}

const GATEWAY_META: Record<string, { label: string; icon: any; color: string; fields: { key: string; label: string; secret?: boolean; placeholder?: string }[] }> = {
  qpay: {
    label: 'QPay',
    icon: QrCode,
    color: 'text-blue-400',
    fields: [
      { key: 'merchant_username', label: 'Merchant Username', placeholder: 'QPay merchant username' },
      { key: 'merchant_password', label: 'Merchant Password', secret: true, placeholder: 'QPay merchant password' },
      { key: 'invoice_code', label: 'Invoice Code', placeholder: 'e.g. MGA_INVOICE' },
      { key: 'callback_url', label: 'Callback URL', placeholder: 'https://your-domain.com/api/qpay/callback' },
    ],
  },
  bank_transfer: {
    label: 'Банк шилжүүлэг',
    icon: Building2,
    color: 'text-green-400',
    fields: [
      { key: 'bank_name', label: 'Банкны нэр', placeholder: 'Хаан банк' },
      { key: 'account_number', label: 'Дансны дугаар', placeholder: '5000XXXXXX' },
      { key: 'account_holder', label: 'Данс эзэмшигч', placeholder: 'Нэр' },
      { key: 'description', label: 'Гүйлгээний утга', placeholder: 'MGA-{order_ref}' },
    ],
  },
  socialpay: {
    label: 'SocialPay',
    icon: Smartphone,
    color: 'text-purple-400',
    fields: [
      { key: 'merchant_id', label: 'Merchant ID', placeholder: 'SocialPay merchant ID' },
      { key: 'terminal_id', label: 'Terminal ID', placeholder: 'Terminal ID' },
      { key: 'secret_key', label: 'Secret Key', secret: true, placeholder: 'SocialPay secret key' },
    ],
  },
  monpay: {
    label: 'MonPay',
    icon: CreditCard,
    color: 'text-orange-400',
    fields: [
      { key: 'merchant_id', label: 'Merchant ID', placeholder: 'MonPay merchant ID' },
      { key: 'api_key', label: 'API Key', secret: true, placeholder: 'MonPay API key' },
      { key: 'secret_key', label: 'Secret Key', secret: true, placeholder: 'MonPay secret key' },
    ],
  },
  wallet: {
    label: 'Wallet Balance',
    icon: Wallet,
    color: 'text-yellow-400',
    fields: [],
  },
};

const AdminPaymentSettings = () => {
  const queryClient = useQueryClient();
  const [editingGateway, setEditingGateway] = useState<string | null>(null);
  const [editConfig, setEditConfig] = useState<Record<string, string>>({});
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});

  const { data: settings = [], isLoading } = useQuery({
    queryKey: ['payment-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('payment_settings' as any)
        .select('*')
        .order('gateway');
      if (error) throw error;
      return (data || []) as unknown as PaymentSetting[];
    },
  });

  const toggleEnabled = useMutation({
    mutationFn: async ({ id, is_enabled }: { id: string; is_enabled: boolean }) => {
      const { error } = await (supabase as any)
        .from('payment_settings')
        .update({ is_enabled: !is_enabled })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-settings'] });
      toast.success('Gateway тохиргоо шинэчлэгдлээ');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const saveConfig = useMutation({
    mutationFn: async ({ id, config }: { id: string; config: Record<string, string> }) => {
      const { error } = await (supabase as any)
        .from('payment_settings')
        .update({ config })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-settings'] });
      toast.success('Тохиргоо хадгалагдлаа');
      setEditingGateway(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const startEdit = (setting: PaymentSetting) => {
    setEditingGateway(setting.gateway);
    setEditConfig({ ...setting.config });
  };

  if (isLoading) {
    return <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="font-display font-semibold text-lg text-foreground">Payment Gateway тохиргоо</h3>
          <p className="text-xs text-muted-foreground mt-1">Төлбөрийн арга бүрийн credentials болон тохиргоог энд оруулна</p>
        </div>
      </div>

      {settings.map((setting) => {
        const meta = GATEWAY_META[setting.gateway];
        if (!meta) return null;
        const isEditing = editingGateway === setting.gateway;
        const Icon = meta.icon;

        return (
          <div key={setting.id} className="card-glossy p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <Icon className={`h-5 w-5 ${meta.color}`} />
                <div>
                  <h4 className="font-display font-semibold text-foreground">{meta.label}</h4>
                  <p className="text-[10px] text-muted-foreground">
                    Шинэчлэгдсэн: {new Date(setting.updated_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleEnabled.mutate({ id: setting.id, is_enabled: setting.is_enabled })}
                  className="flex items-center gap-1.5 text-xs"
                  disabled={toggleEnabled.isPending}
                >
                  {setting.is_enabled ? (
                    <><ToggleRight className="h-5 w-5 text-success" /><span className="text-success font-medium">Идэвхтэй</span></>
                  ) : (
                    <><ToggleLeft className="h-5 w-5 text-muted-foreground" /><span className="text-muted-foreground">Идэвхгүй</span></>
                  )}
                </button>
              </div>
            </div>

            {meta.fields.length > 0 && (
              <>
                {isEditing ? (
                  <div className="space-y-3 mt-4">
                    {meta.fields.map((field) => (
                      <div key={field.key}>
                        <label className="text-xs text-muted-foreground mb-1 block">{field.label}</label>
                        <div className="relative">
                          <input
                            type={field.secret && !showSecrets[field.key] ? 'password' : 'text'}
                            value={editConfig[field.key] || ''}
                            onChange={(e) => setEditConfig((prev) => ({ ...prev, [field.key]: e.target.value }))}
                            placeholder={field.placeholder}
                            className="w-full bg-muted rounded-lg px-3 py-2 text-sm outline-none text-foreground placeholder:text-muted-foreground pr-10"
                          />
                          {field.secret && (
                            <button
                              type="button"
                              onClick={() => setShowSecrets((prev) => ({ ...prev, [field.key]: !prev[field.key] }))}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            >
                              {showSecrets[field.key] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => saveConfig.mutate({ id: setting.id, config: editConfig })}
                        disabled={saveConfig.isPending}
                        className="flex items-center gap-1.5 px-4 py-1.5 gradient-primary text-primary-foreground rounded-lg text-xs font-medium"
                      >
                        {saveConfig.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                        Хадгалах
                      </button>
                      <button
                        onClick={() => setEditingGateway(null)}
                        className="px-4 py-1.5 bg-muted text-foreground rounded-lg text-xs"
                      >
                        Цуцлах
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3">
                    <div className="grid grid-cols-2 gap-2">
                      {meta.fields.map((field) => {
                        const val = setting.config[field.key];
                        return (
                          <div key={field.key} className="text-xs">
                            <span className="text-muted-foreground">{field.label}: </span>
                            <span className="text-foreground font-mono">
                              {field.secret && val ? '••••••••' : val || '—'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <button
                      onClick={() => startEdit(setting)}
                      className="mt-3 px-3 py-1.5 bg-muted text-foreground rounded-lg text-xs font-medium hover:bg-border transition-colors"
                    >
                      Тохиргоо засах
                    </button>
                  </div>
                )}
              </>
            )}

            {meta.fields.length === 0 && (
              <p className="text-xs text-muted-foreground mt-2">Тохиргоо шаардлагагүй — автоматаар идэвхтэй.</p>
            )}
          </div>
        );
      })}

      <div className="card-glossy p-5 border-dashed border-border/50">
        <h4 className="font-display font-semibold text-foreground mb-2">SocialPay / MonPay API авах заавар</h4>
        <div className="space-y-3 text-xs text-muted-foreground">
          <div>
            <p className="font-medium text-foreground">SocialPay:</p>
            <ol className="list-decimal list-inside space-y-1 ml-2">
              <li>Голомт банкны e-Commerce үйлчилгээнд бүртгүүлэх</li>
              <li>SocialPay merchant dashboard руу нэвтрэх</li>
              <li>Merchant ID, Terminal ID, Secret Key авах</li>
              <li>Callback URL тохируулах</li>
            </ol>
          </div>
          <div>
            <p className="font-medium text-foreground">MonPay:</p>
            <ol className="list-decimal list-inside space-y-1 ml-2">
              <li>MonPay merchant бүртгэл үүсгэх (monpay.mn)</li>
              <li>API Integration хэсгээс credentials авах</li>
              <li>Merchant ID, API Key, Secret Key оруулах</li>
            </ol>
          </div>
          <div>
            <p className="font-medium text-foreground">QPay:</p>
            <ol className="list-decimal list-inside space-y-1 ml-2">
              <li>QPay merchant бүртгэл үүсгэх (merchant.qpay.mn)</li>
              <li>Username, Password авах</li>
              <li>Invoice code тохируулах</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPaymentSettings;
