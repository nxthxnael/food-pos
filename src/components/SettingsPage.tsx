import { useState } from "react";
import { Save, Info, DollarSign, Edit2, Trash2, Plus } from "lucide-react";
import { Header } from "./Header";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "./ui/card";
import { Alert, AlertDescription } from "./ui/alert";
import { Separator } from "./ui/separator";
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
  DialogTrigger,
} from "./ui/dialog";
import { v4 as uuidv4 } from "uuid";
import type { Product } from "../App";

interface SettingsPageProps {
  products: Product[];
  updateProducts: (products: Product[]) => void;
  navigateTo: (page: "home" | "checkout" | "transactions" | "settings") => void;
  onLogout: () => void;
}

export function SettingsPage({
  products,
  updateProducts,
  navigateTo,
  onLogout,
}: SettingsPageProps) {
  const [editedProducts, setEditedProducts] = useState<Product[]>(products);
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

  const handleProductChange = (
    id: string,
    field: keyof Product,
    value: string | number,
  ) => {
    setEditedProducts(
      editedProducts.map((p) =>
        p.id === id
          ? {
              ...p,
              [field]: field === "price" ? Math.max(0, Number(value)) : value,
            }
          : p,
      ),
    );
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct({ ...product });
    setIsNewProduct(false);
  };

  const handleAddProduct = () => {
    setEditingProduct({ id: uuidv4(), name: "", price: 0 });
    setIsNewProduct(true);
  };

  const handleSaveProduct = () => {
    if (!editingProduct) return;

    if (!editingProduct.name.trim()) {
      setError("Product name is required");
      return;
    }

    if (editingProduct.price <= 0) {
      setError("Price must be greater than 0");
      return;
    }

    if (isNewProduct) {
      setEditedProducts([...editedProducts, editingProduct]);
      setSuccess("Product added successfully!");
    } else {
      setEditedProducts(
        editedProducts.map((p) =>
          p.id === editingProduct.id ? editingProduct : p,
        ),
      );
      setSuccess("Product updated successfully!");
    }

    setEditingProduct(null);
    setTimeout(resetMessages, 3000);
  };

  const confirmDelete = (productId: string) => {
    setProductToDelete(productId);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteProduct = () => {
    if (!productToDelete) return;

    setEditedProducts(editedProducts.filter((p) => p.id !== productToDelete));
    setSuccess("Product deleted successfully!");
    setIsDeleteDialogOpen(false);
    setProductToDelete(null);
    setTimeout(resetMessages, 3000);
  };

  const handleSaveAll = () => {
    updateProducts(editedProducts);
    setSuccess("All changes saved successfully!");
    setTimeout(resetMessages, 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        onLogout={onLogout}
        navigateTo={navigateTo}
        currentPage="settings"
      />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Tabs defaultValue="about">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="about">About</TabsTrigger>
              <TabsTrigger value="products">Product Management</TabsTrigger>
            </TabsList>

            {/* About Tab */}
            <TabsContent value="about">
              <Card className="border-2 border-gray-200">
                <CardHeader>
                  <CardTitle
                    className="flex items-center"
                    style={{ color: "#333333" }}
                  >
                    <Info
                      className="w-5 h-5 mr-2"
                      style={{ color: "#FFD700" }}
                    />
                    About Popcorn Delights
                  </CardTitle>
                  <CardDescription>
                    Business information and system details
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div
                      className="p-6 rounded-lg"
                      style={{
                        background:
                          "linear-gradient(135deg, #FFF9E6 0%, #FFFFFF 100%)",
                      }}
                    >
                      <h3 className="text-xl mb-2" style={{ color: "#333333" }}>
                        Welcome to Popcorn Delights POS
                      </h3>
                      <p className="text-gray-600 leading-relaxed">
                        Your all-in-one point of sale system for managing
                        popcorn sales. We make it easy to process M-Pesa
                        payments, track transactions, and manage your inventory
                        efficiently.
                      </p>
                    </div>

                    <Separator />

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="mb-3" style={{ color: "#333333" }}>
                          Business Details
                        </h4>
                        <dl className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <dt className="text-gray-500">Business Name:</dt>
                            <dd>Popcorn Delights</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-gray-500">Location:</dt>
                            <dd>Kenya</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-gray-500">Payment Method:</dt>
                            <dd>M-Pesa</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-gray-500">Tax Rate:</dt>
                            <dd>16% VAT</dd>
                          </div>
                        </dl>
                      </div>

                      <div>
                        <h4 className="mb-3" style={{ color: "#333333" }}>
                          System Features
                        </h4>
                        <ul className="space-y-2 text-sm text-gray-600">
                          <li className="flex items-start">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FFD700] mt-2 mr-2"></span>
                            <span>Real-time M-Pesa integration</span>
                          </li>
                          <li className="flex items-start">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FFD700] mt-2 mr-2"></span>
                            <span>Transaction history & reporting</span>
                          </li>
                          <li className="flex items-start">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FFD700] mt-2 mr-2"></span>
                            <span>Flexible pricing management</span>
                          </li>
                          <li className="flex items-start">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FFD700] mt-2 mr-2"></span>
                            <span>CSV export for accounting</span>
                          </li>
                          <li className="flex items-start">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FFD700] mt-2 mr-2"></span>
                            <span>Mobile-responsive design</span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <Separator />

                    <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
                      <h4 className="mb-2 text-blue-900">Support & Contact</h4>
                      <p className="text-sm text-blue-700">
                        For technical support or business inquiries, please
                        contact our team. We&apos;re here to help you grow your
                        popcorn business!
                      </p>
                    </div>

                    <div className="text-center text-sm text-gray-500 pt-4">
                      <p>Popcorn Delights POS v1.0.0</p>
                      <p className="mt-1">© 2025 All rights reserved</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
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
                        {editedProducts.map((product) => (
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
                        {editedProducts.length === 0 && (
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
                <CardFooter className="flex justify-end space-x-2 border-t px-6 py-4">
                  <Button
                    variant="outline"
                    onClick={() => setEditedProducts(products)}
                    disabled={
                      JSON.stringify(editedProducts) ===
                      JSON.stringify(products)
                    }
                  >
                    Discard Changes
                  </Button>
                  <Button
                    onClick={handleSaveAll}
                    disabled={
                      JSON.stringify(editedProducts) ===
                      JSON.stringify(products)
                    }
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </CardFooter>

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
                  <div className="space-y-4">
                    {editedProducts.map((product) => (
                      <Card
                        key={product.id}
                        className="border-2 border-gray-200"
                      >
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center">
                              <Edit2 className="w-5 h-5 mr-2 text-gray-400" />
                              <h4 className="text-lg">{product.name}</h4>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`price-${product.id}`}>
                              Price (KSH)
                            </Label>
                            <div className="flex items-center space-x-2">
                              <span className="text-gray-500">KSH</span>
                              <Input
                                id={`price-${product.id}`}
                                type="number"
                                value={product.price}
                                onChange={(e) =>
                                  handleProductChange(
                                    product.id,
                                    "price",
                                    e.target.value,
                                  )
                                }
                                className="border-gray-300"
                                min={0}
                                step={0.01}
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button
                      onClick={handleSaveAll}
                      className="text-white"
                      style={{
                        background:
                          "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)",
                      }}
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </Button>
                  </div>

                  <Separator />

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
    </div>
  );
}
