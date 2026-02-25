import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, Ticket } from 'lucide-react';

interface Coupon {
    id: string;
    code: string;
    discount_percentage: number;
    is_active: boolean;
    expires_at: string | null;
    created_at: string;
}

const CouponsManager = () => {
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
    const [formData, setFormData] = useState({
        code: '',
        discount_percentage: 0,
        is_active: true,
        expires_at: '',
    });

    const fetchCoupons = async () => {
        const { data, error } = await (supabase
            .from('coupons' as any)
            .select('*') as any)
            .order('created_at', { ascending: false });

        if (error) {
            toast({ title: 'Error', description: 'Failed to fetch coupons', variant: 'destructive' });
        } else {
            setCoupons(data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    const resetForm = () => {
        setFormData({
            code: '',
            discount_percentage: 0,
            is_active: true,
            expires_at: ''
        });
        setEditingCoupon(null);
    };

    const handleOpenDialog = (coupon?: Coupon) => {
        if (coupon) {
            setEditingCoupon(coupon);
            setFormData({
                code: coupon.code,
                discount_percentage: coupon.discount_percentage,
                is_active: coupon.is_active,
                expires_at: coupon.expires_at ? new Date(coupon.expires_at).toISOString().split('T')[0] : '',
            });
        } else {
            resetForm();
        }
        setIsDialogOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const payload = {
            ...formData,
            code: formData.code.toUpperCase(),
            expires_at: formData.expires_at ? new Date(formData.expires_at).toISOString() : null,
        };

        if (editingCoupon) {
            const { error } = await (supabase
                .from('coupons' as any)
                .update(payload)
                .eq('id', editingCoupon.id) as any);

            if (error) {
                toast({ title: 'Error', description: 'Failed to update coupon', variant: 'destructive' });
            } else {
                toast({ title: 'Success', description: 'Coupon updated' });
                fetchCoupons();
                setIsDialogOpen(false);
                resetForm();
            }
        } else {
            const { error } = await (supabase
                .from('coupons' as any)
                .insert([payload]) as any);

            if (error) {
                toast({ title: 'Error', description: 'Failed to create coupon', variant: 'destructive' });
            } else {
                toast({ title: 'Success', description: 'Coupon created' });
                fetchCoupons();
                setIsDialogOpen(false);
                resetForm();
            }
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this coupon?')) return;

        const { error } = await (supabase.from('coupons' as any).delete().eq('id', id) as any);

        if (error) {
            toast({ title: 'Error', description: 'Failed to delete coupon', variant: 'destructive' });
        } else {
            toast({ title: 'Success', description: 'Coupon deleted' });
            fetchCoupons();
        }
    };

    const toggleStatus = async (coupon: Coupon) => {
        const { error } = await (supabase
            .from('coupons' as any)
            .update({ is_active: !coupon.is_active })
            .eq('id', coupon.id) as any);

        if (error) {
            toast({ title: 'Error', description: 'Failed to update status', variant: 'destructive' });
        } else {
            fetchCoupons();
        }
    };

    if (loading) {
        return <div className="text-center py-8">Loading coupons...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <Ticket className="h-5 w-5 text-primary" />
                    <h2 className="text-lg font-light">Discount Coupons ({coupons.length})</h2>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={() => handleOpenDialog()} className="rounded-none">
                            <Plus className="h-4 w-4 mr-2" />
                            Add Coupon
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="!rounded-none">
                        <DialogHeader>
                            <DialogTitle className="font-light">
                                {editingCoupon ? 'Edit Coupon' : 'Add Coupon'}
                            </DialogTitle>
                            <DialogDescription className="text-muted-foreground text-xs font-light">
                                Create a discount code for your customers.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label>Coupon Code</Label>
                                <Input
                                    value={formData.code}
                                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                    required
                                    placeholder="E.G. FIRST10, SAVE20"
                                    className="rounded-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Discount Percentage (%)</Label>
                                <Input
                                    type="number"
                                    min="1"
                                    max="100"
                                    value={formData.discount_percentage}
                                    onChange={(e) => setFormData({ ...formData, discount_percentage: Number(e.target.value) })}
                                    required
                                    className="rounded-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Expiry Date (Optional)</Label>
                                <Input
                                    type="date"
                                    value={formData.expires_at}
                                    onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
                                    className="rounded-none"
                                />
                            </div>
                            <div className="flex items-center space-x-2">
                                <Switch
                                    id="coupon-active"
                                    checked={formData.is_active}
                                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                                />
                                <Label htmlFor="coupon-active">Active</Label>
                            </div>
                            <Button type="submit" className="w-full rounded-none mt-4">
                                {editingCoupon ? 'Update' : 'Create'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="border border-border">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50">
                            <TableHead>Code</TableHead>
                            <TableHead>Discount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Expires</TableHead>
                            <TableHead className="w-24">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {coupons.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-10 text-muted-foreground font-light">
                                    No coupons created yet.
                                </TableCell>
                            </TableRow>
                        ) : (
                            coupons.map((coupon) => (
                                <TableRow key={coupon.id}>
                                    <TableCell className="font-medium tracking-wider">{coupon.code}</TableCell>
                                    <TableCell>{coupon.discount_percentage}%</TableCell>
                                    <TableCell>
                                        <button
                                            onClick={() => toggleStatus(coupon)}
                                            className={`px-2 py-0.5 text-[10px] uppercase tracking-widest ${coupon.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
                                        >
                                            {coupon.is_active ? 'Active' : 'Inactive'}
                                        </button>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground text-sm">
                                        {coupon.expires_at ? new Date(coupon.expires_at).toLocaleDateString() : 'Never'}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleOpenDialog(coupon)}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDelete(coupon.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};

export default CouponsManager;
