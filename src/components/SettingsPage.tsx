import { useState } from "react";
import { Save, DollarSign, Edit2, Trash2, Plus } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Alert, AlertDescription } from "./ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { v4 as uuidv4 } from "uuid";
import { BackupCard } from "./BackupCard";
import { BusinessForm } from "./BusinessForm";
import { PromptForm } from "./PromptForm";
import { type PromptKeys, relayUrl } from "../lib/prompt";
import type { Business } from "../lib/business";
import type { Backup } from "../lib/backup";
import type { Product, Transaction } from "../App";

interface SettingsPageProps {
  products: Product[];
  updateProducts: (products: Product[]) => Promise<void>;
  transactions: Transaction[];
  business: Business;
  promptKeys?: PromptKeys;
  savePromptKeys: (keys?: PromptKeys) => Promise<void>;
  saveBusiness: (business: Business, pin?: string) => Promise<void>;
  restore: (backup: Backup) => Promise<void>;
}

export function SettingsPage({
  products,
  updateProducts,
  transactions,
  business,
  saveBusiness,
  promptKeys,
  savePromptKeys,
  restore,
}: SettingsPageProps) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const resetMessages = () => {
    setSuccess("");
    setError("");
  };

  const handleEditProduct = (product: Product) => {
    resetMessages();
    setEditingProduct({ ...product });
    setIsNewProduct(false);
  };

  const handleAddProduct = () => {
    resetMessages();
    setEditingProduct({ id: uuidv4(), name: "", price: 0 });
    setIsNewProduct(true);
  };

  const handleSaveProduct = async () => {
    if (!editingProduct) return;

    if (!editingProduct.name.trim()) {
      setError("Product name is required");
      return;
    }

    if (editingProduct.price <= 0) {
      setError("Price must be greater than 0");
      return;
    }

    try {
      await updateProducts(
        isNewProduct
          ? [...products, editingProduct]
          : products.map((p) => (p.id === editingProduct.id ? editingProduct : p)),
      );
      setError("");
      setSuccess(isNewProduct ? "Product added successfully!" : "Product updated successfully!");
    } catch {
      setError("Could not save the product. Check that this device has free space.");
      return;
    }

    setEditingProduct(null);
    setTimeout(resetMessages, 3000);
  };

  const confirmDelete = (productId: string) => {
    resetMessages();
    setProductToDelete(productId);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;

    try {
      await updateProducts(products.filter((p) => p.id !== productToDelete));
      setError("");
      setSuccess("Product deleted successfully!");
    } catch {
      setError("Could not delete the product. Please try again.");
      return;
    }
    setIsDeleteDialogOpen(false);
    setProductToDelete(null);
    setTimeout(resetMessages, 3000);
  };

  return (
    <>
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Tabs defaultValue="business">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="business">Business</TabsTrigger>
              <TabsTrigger value="products">Products</TabsTrigger>
              <TabsTrigger value="backup">Backup</TabsTrigger>
              <TabsTrigger value="about">About</TabsTrigger>
            </TabsList>

            <TabsContent value="business" className="space-y-6">
              <Card className="border-2 border-gray-200">
                <CardHeader>
                  <CardTitle style={{ color: "#333333" }}>Business details</CardTitle>
                  <CardDescription>Where your customers send their payments</CardDescription>
                </CardHeader>
                <CardContent>
                  <BusinessForm initial={business} hasPin onSave={saveBusiness} />
                </CardContent>
              </Card>
              {relayUrl && <PromptForm keys={promptKeys} saveKeys={savePromptKeys} />}
            </TabsContent>

            {/* About Tab */}
            <TabsContent value="about">
              <Card className="border-2 border-gray-200">
                <CardHeader>
                  <CardTitle style={{ color: "#333333" }}>About Food POS</CardTitle>
                  <CardDescription>A point of sale for small food businesses</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-gray-600">
                  <p>
                    Your sales, products and business details are stored on this device only. If you
                    turn on M-Pesa prompts, each prompt sends its phone number, amount and your
                    Daraja keys to Safaricom.
                  </p>
                  <p>
                    Install the app to open it from your home screen, with or without internet. Use
                    the Install button at the top, or your browser menu: "Add to Home Screen" on
                    iPhone, "Install app" elsewhere.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="backup">
              <BackupCard backup={{ sales: transactions, products, business }} restore={restore} />
            </TabsContent>

            {/* Product Management Tab */}
            <TabsContent value="products">
              <Card className="border-2 border-gray-200">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <DollarSign
                        className="w-5 h-5 mr-2"
                        style={{ color: "#FFD700" }}
                      />
                      <CardTitle style={{ color: "#333333" }}>
                        Product Management
                      </CardTitle>
                    </div>
                    <Button
                      onClick={handleAddProduct}
                      size="sm"
                      className="gap-1"
                    >
                      <Plus className="h-4 w-4" />
                      Add Product
                    </Button>
                  </div>
                  <CardDescription>Manage your product catalog</CardDescription>
                </CardHeader>
                <CardContent>
                  {(success || error) && (
                    <Alert
                      className={`mb-4 ${success ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}
                    >
                      <AlertDescription
                        className={success ? "text-green-800" : "text-red-800"}
                      >
                        {success || error}
                      </AlertDescription>
                    </Alert>
                  )}
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Product Name</TableHead>
                          <TableHead>Price (Ksh)</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {products.map((product) => (
                          <TableRow key={product.id}>
                            <TableCell className="font-medium">
                              {product.name}
                            </TableCell>
                            <TableCell>
                              Ksh {product.price.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditProduct(product)}
                              >
                                <Edit2 className="h-4 w-4 mr-1" />
                                Edit
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-red-600 border-red-200 hover:bg-red-50"
                                onClick={() => confirmDelete(product.id)}
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                Delete
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                        {products.length === 0 && (
                          <TableRow>
                            <TableCell
                              colSpan={3}
                              className="text-center py-8 text-gray-500"
                            >
                              No products found. Click "Add Product" to get
                              started.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
                {/* Add/Edit Product Dialog */}
                <Dialog
                  open={!!editingProduct}
                  onOpenChange={(open: boolean) =>
                    !open && setEditingProduct(null)
                  }
                >
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>
                        {isNewProduct ? "Add New Product" : "Edit Product"}
                      </DialogTitle>
                      <DialogDescription>
                        {isNewProduct
                          ? "Add a new product to your catalog"
                          : "Update the product details"}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="product-name">Product Name</Label>
                        <Input
                          id="product-name"
                          value={editingProduct?.name || ""}
                          onChange={(e) =>
                            setEditingProduct((prev) =>
                              prev ? { ...prev, name: e.target.value } : null,
                            )
                          }
                          placeholder="Enter product name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="product-price">Price (Ksh)</Label>
                        <Input
                          id="product-price"
                          type="number"
                          min="0"
                          step="0.01"
                          value={editingProduct?.price || ""}
                          onChange={(e) =>
                            setEditingProduct((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    price: parseFloat(e.target.value) || 0,
                                  }
                                : null,
                            )
                          }
                          placeholder="Enter price"
                        />
                      </div>
                    </div>
                    {error && (
                      <p role="alert" className="text-sm text-red-600">
                        {error}
                      </p>
                    )}
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setEditingProduct(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleSaveProduct}
                        disabled={
                          !editingProduct?.name.trim() ||
                          editingProduct.price <= 0
                        }
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {isNewProduct ? "Add Product" : "Save Changes"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                {/* Delete Confirmation Dialog */}
                <Dialog
                  open={isDeleteDialogOpen}
                  onOpenChange={setIsDeleteDialogOpen}
                >
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Delete Product</DialogTitle>
                      <DialogDescription>
                        Are you sure you want to delete this product? This
                        action cannot be undone.
                      </DialogDescription>
                    </DialogHeader>
                    {error && (
                      <p role="alert" className="text-sm text-red-600">
                        {error}
                      </p>
                    )}
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setIsDeleteDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={handleDeleteProduct}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                <CardContent>
                  <div className="p-4 bg-amber-50 border-2 border-amber-200 rounded-lg">
                    <h4 className="mb-2 text-amber-900">Admin Notice</h4>
                    <p className="text-sm text-amber-700">
                      Price changes will apply to all new sales immediately.
                      Previous transactions will retain their original pricing.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </>
  );
}
