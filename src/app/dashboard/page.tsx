'use client'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Wallet, Plus, Edit2, Trash2, TrendingUp, LogOut, BarChart3, Smartphone } from 'lucide-react'
import { format } from 'date-fns'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import type {Expense} from '@/contexts/AuthContext'
const CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Other'
]
export default function Dashboard() {
  const { user, logout, update } = useAuth()
  const router = useRouter()
  const expenses=user?.expenses ?? []
  const isLoading=false
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    payment:'Cash', notes: ''
  })
  // Redirect to home if not logged in
  useEffect(() => {
    if (!user) {
      router.push('/')
      return
    }
  }, [user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.category || isSubmitting) return
    setIsSubmitting(true)
    try {
      const item={...formData,amount:Number(formData.amount),id:editingExpense?.id ?? crypto.randomUUID()}
      await update([item,...expenses.filter(x=>x.id!==item.id)])
      setShowAddDialog(false)
    } finally { setIsSubmitting(false) }
  }
  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense)
    setFormData({
      amount: expense.amount.toString(),
      category: expense.category,
      date: format(new Date(expense.date+'T12:00:00'), 'yyyy-MM-dd'),
      payment:expense.payment, notes: expense.notes
    })
    setShowAddDialog(true)
  }
  const handleDelete = (id:string) => update(expenses.filter(x=>x.id!==id))
  const handleLogout = () => {
    logout()
  }
  const totalSpending = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  if (!user) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-amber-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex flex-wrap gap-3 items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600 rounded-2xl">
              <Wallet className="w-8 h-8 text-amber-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-blue-900">Expense Dashboard</h1>
              <p className="text-blue-700">Welcome back, {user.name}!</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => router.push('/summary')}
              className="border-blue-200 text-blue-700 hover:bg-blue-50"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Summary
            </Button>
            <Button
              variant="outline"
              onClick={handleLogout}
              className="border-red-200 text-red-700 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </header>
        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="border-blue-200 bg-white/80 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-700 text-sm">Total Spending</p>
                  <p className="text-2xl font-bold text-blue-900">${totalSpending.toFixed(2)}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-amber-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-blue-200 bg-white/80 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-700 text-sm">Total Expenses</p>
                  <p className="text-2xl font-bold text-blue-900">{expenses.length}</p>
                </div>
                <Wallet className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-blue-200 bg-white/80 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-700 text-sm">Average Expense</p>
                  <p className="text-2xl font-bold text-blue-900">
                    ${expenses.length > 0 ? (totalSpending / expenses.length).toFixed(2) : '0.00'}
                  </p>
                </div>
                <BarChart3 className="w-8 h-8 text-amber-600" />
              </div>
            </CardContent>
          </Card>
        </div>
        {/* Add Expense Button */}
        <Tabs defaultValue="expenses" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="expenses" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              Expenses
            </TabsTrigger>
            <TabsTrigger value="payment" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              Payment Methods
            </TabsTrigger>
          </TabsList>
          <TabsContent value="expenses" className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-blue-900">Expense Management</h2>
          <Dialog open={showAddDialog} onOpenChange={open=>{
            if(open){setEditingExpense(null);setFormData({payment:'Cash',amount:'',category:'',notes:'',date:format(new Date(),'yyyy-MM-dd')})}
            setShowAddDialog(open)
          }}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Add Expense
              </Button>
            </DialogTrigger>
            <DialogContent className="border-blue-200">
              <DialogHeader>
                <DialogTitle className="text-blue-900">
                  {editingExpense ? 'Edit Expense' : 'Add New Expense'}
                </DialogTitle>
                <DialogDescription className="text-blue-700">
                  Enter the details of your expense
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="amount" className="text-blue-900">Amount ($)</Label>
                  <Input
                    id="amount"
                    type="number"
                    min="0.01" step="0.01"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="border-blue-200 focus:border-blue-500"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-blue-900">Category</Label>
                  <Select required
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger className="border-blue-200">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date" className="text-blue-900">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="border-blue-200 focus:border-blue-500"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payment">Payment method</Label>
                  <select id="payment" className="w-full border rounded-md p-2" value={formData.payment} onChange={e=>setFormData({...formData,payment:e.target.value})}>
                    {['Cash','UPI','PhonePe','Card'].map(x=><option key={x}>{x}</option>)}
                  </select>
                  <Label htmlFor="notes" className="text-blue-900">Notes (optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Add any notes..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="border-blue-200 focus:border-blue-500"
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowAddDialog(false)
                      setEditingExpense(null)
                      setFormData({
                        amount: '',
                        category: '',
                        date: format(new Date(), 'yyyy-MM-dd'),
                        payment:'Cash', notes: ''
                      })
                    }}
                    className="border-blue-200 text-blue-700"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {isSubmitting ? 'Saving...' : (editingExpense ? 'Update' : 'Add Expense')}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        {/* Expenses Table */}
        <Card className="border-blue-200 bg-white/80 backdrop-blur">
          <CardContent className="p-6">
            {isLoading ? (
              <div className="text-center py-8 text-blue-700">Loading expenses...</div>
            ) : expenses.length === 0 ? (
              <div className="text-center py-8 text-blue-700">
                <Wallet className="w-12 h-12 mx-auto mb-4 text-blue-300" />
                <p>No expenses yet. Add your first expense to get started!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-blue-200">
                      <TableHead className="text-blue-900">Date</TableHead>
                      <TableHead className="text-blue-900">Category</TableHead>
                      <TableHead className="text-blue-900">Amount</TableHead>
                      <TableHead className="text-blue-900">Notes</TableHead>
                      <TableHead className="text-blue-900">Payment</TableHead>
                      <TableHead className="text-blue-900">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenses.map((expense) => (
                      <TableRow key={expense.id} className="border-blue-100">
                        <TableCell className="text-blue-800">
                          {format(new Date(expense.date+'T12:00:00'), 'MMM dd, yyyy')}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                            {expense.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-semibold text-blue-900">
                          ${expense.amount.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-blue-700 max-w-xs truncate">
                          {expense.notes || '-'}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{expense.payment}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(expense)}
                              className="border-blue-200 text-blue-700 hover:bg-blue-50"
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="border-red-200 text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Expense</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete this expense? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(expense.id)}
                                    className="bg-red-600 hover:bg-red-700"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="payment" className="space-y-6">
        <Card className="p-6">Select Cash, UPI, PhonePe or Card when recording an expense. This review uses manual entries only. No bank connection is required.</Card>
      </TabsContent>
      </Tabs>
      </div>
    </div>
  )
}