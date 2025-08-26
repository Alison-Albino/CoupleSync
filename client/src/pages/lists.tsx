import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/header";
import ListForm from "@/components/list-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Plus, MapPin, Check, Car, Utensils, Star, Palette, Trash2 } from "lucide-react";
import type { List, ListItem } from "@shared/schema";

export default function Lists() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showListForm, setShowListForm] = useState(false);
  const [newItemInputs, setNewItemInputs] = useState<{ [listId: string]: string }>({});

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: lists = [], isLoading: listsLoading } = useQuery<(List & { items: ListItem[] })[]>({
    queryKey: ["/api/lists"],
    retry: false,
  });

  const createListMutation = useMutation({
    mutationFn: async (listData: any) => {
      const response = await apiRequest("POST", "/api/lists", listData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lists"] });
      setShowListForm(false);
      toast({
        title: "Success",
        description: "List created successfully!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create list. Please try again.",
        variant: "destructive",
      });
    },
  });

  const createItemMutation = useMutation({
    mutationFn: async ({ listId, itemData }: { listId: string; itemData: any }) => {
      const response = await apiRequest("POST", `/api/lists/${listId}/items`, itemData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lists"] });
      setNewItemInputs({});
      toast({
        title: "Success",
        description: "Item added successfully!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to add item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: async ({ listId, itemId, itemData }: { listId: string; itemId: string; itemData: any }) => {
      const response = await apiRequest("PATCH", `/api/lists/${listId}/items/${itemId}`, itemData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lists"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async ({ listId, itemId }: { listId: string; itemId: string }) => {
      await apiRequest("DELETE", `/api/lists/${listId}/items/${itemId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lists"] });
      toast({
        title: "Success",
        description: "Item deleted successfully!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "travel":
        return <MapPin className="text-neuma-secondary" size={16} />;
      case "date-ideas":
        return <Star className="text-neuma-accent" size={16} />;
      case "goals":
        return <Check className="text-neuma-success" size={16} />;
      default:
        return <Palette className="text-neuma-secondary" size={16} />;
    }
  };

  const handleAddItem = (listId: string) => {
    const title = newItemInputs[listId]?.trim();
    if (title) {
      createItemMutation.mutate({
        listId,
        itemData: { title }
      });
    }
  };

  const handleToggleItem = (listId: string, itemId: string, isCompleted: boolean) => {
    updateItemMutation.mutate({
      listId,
      itemId,
      itemData: { isCompleted: !isCompleted }
    });
  };

  const getProgress = (items: ListItem[]) => {
    if (items.length === 0) return 0;
    const completedItems = items.filter(item => item.isCompleted).length;
    return Math.round((completedItems / items.length) * 100);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neuma-bg flex items-center justify-center">
        <div className="neuma-card rounded-xl p-8">
          <p className="text-neuma-text" data-testid="text-loading">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-neuma-bg">
      <Header />
      
      <div className="p-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Lists */}
            <div className="space-y-6">
              {listsLoading ? (
                <div className="neuma-card rounded-2xl p-6">
                  <p className="text-neuma-text" data-testid="text-loading-lists">Loading lists...</p>
                </div>
              ) : lists.length === 0 ? (
                <div className="neuma-card rounded-2xl p-6">
                  <p className="text-neuma-text opacity-70" data-testid="text-no-lists">
                    No lists yet. Create your first shared list!
                  </p>
                </div>
              ) : (
                lists.map((list) => (
                  <div key={list.id} className="neuma-card rounded-2xl p-6" data-testid={`list-card-${list.id}`}>
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-neuma-text" data-testid={`list-title-${list.id}`}>
                        {list.title}
                      </h3>
                      <div className="flex items-center space-x-2">
                        {getCategoryIcon(list.category)}
                        <span className="text-sm text-neuma-success font-semibold" data-testid={`list-progress-${list.id}`}>
                          {getProgress(list.items)}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      {list.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center space-x-3 p-3 neuma-card shadow-neuma-small rounded-xl"
                          data-testid={`list-item-${item.id}`}
                        >
                          <Checkbox
                            checked={item.isCompleted}
                            onCheckedChange={() => handleToggleItem(list.id, item.id, item.isCompleted)}
                            data-testid={`checkbox-item-${item.id}`}
                          />
                          <span
                            className={`flex-1 text-neuma-text ${
                              item.isCompleted ? 'line-through opacity-50' : ''
                            }`}
                            data-testid={`item-title-${item.id}`}
                          >
                            {item.title}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteItemMutation.mutate({ listId: list.id, itemId: item.id })}
                            className="text-red-500 hover:text-red-700"
                            data-testid={`button-delete-item-${item.id}`}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      ))}
                      
                      {/* Add new item */}
                      <div className="flex items-center space-x-3 p-3 neuma-card shadow-neuma-small rounded-xl">
                        <Input
                          placeholder="Add new item..."
                          value={newItemInputs[list.id] || ''}
                          onChange={(e) => setNewItemInputs({ ...newItemInputs, [list.id]: e.target.value })}
                          onKeyPress={(e) => e.key === 'Enter' && handleAddItem(list.id)}
                          className="neuma-input border-0"
                          data-testid={`input-new-item-${list.id}`}
                        />
                        <Button
                          onClick={() => handleAddItem(list.id)}
                          disabled={!newItemInputs[list.id]?.trim()}
                          className="neuma-button shadow-neuma-small p-2 rounded-xl text-neuma-text"
                          data-testid={`button-add-item-${list.id}`}
                        >
                          <Plus size={16} />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Create List */}
            <div className="space-y-6">
              <div className="neuma-card rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-neuma-text mb-4" data-testid="text-create-list">Create New List</h3>
                <Button
                  onClick={() => setShowListForm(true)}
                  className="w-full gradient-accent text-white py-3 rounded-xl font-semibold shadow-neuma-small hover:shadow-neuma transition-all duration-200"
                  data-testid="button-create-list"
                >
                  <Plus className="mr-2" size={16} />
                  Create List
                </Button>
              </div>

              {/* Goals Progress (if any goals lists exist) */}
              {lists.filter(list => list.category === 'goals').map((goalsList) => (
                <div key={goalsList.id} className="neuma-card rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-neuma-text mb-4" data-testid={`goals-title-${goalsList.id}`}>
                    {goalsList.title}
                  </h3>
                  <div className="space-y-4">
                    {goalsList.items.map((goal) => (
                      <div key={goal.id} className="p-4 neuma-card shadow-neuma-small rounded-xl" data-testid={`goal-card-${goal.id}`}>
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-medium text-neuma-text" data-testid={`goal-title-${goal.id}`}>
                            {goal.title}
                          </span>
                          {goal.currentValue && goal.targetValue && (
                            <span className="text-sm text-neuma-success font-semibold" data-testid={`goal-progress-${goal.id}`}>
                              {Math.round((parseInt(goal.currentValue.replace(/\D/g, '')) / parseInt(goal.targetValue.replace(/\D/g, ''))) * 100)}%
                            </span>
                          )}
                        </div>
                        {goal.currentValue && goal.targetValue && (
                          <div className="w-full bg-neuma-surface rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-neuma-success to-neuma-accent h-2 rounded-full"
                              style={{
                                width: `${Math.min(100, (parseInt(goal.currentValue.replace(/\D/g, '')) / parseInt(goal.targetValue.replace(/\D/g, ''))) * 100)}%`
                              }}
                            />
                          </div>
                        )}
                        {goal.targetValue && (
                          <p className="text-xs text-neuma-text opacity-70 mt-2" data-testid={`goal-target-${goal.id}`}>
                            Target: {goal.targetValue}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* List Form Dialog */}
      <Dialog open={showListForm} onOpenChange={setShowListForm}>
        <DialogContent className="neuma-card border-0">
          <DialogHeader>
            <DialogTitle className="text-neuma-text" data-testid="text-add-list-title">Create New List</DialogTitle>
          </DialogHeader>
          <ListForm
            onSubmit={(data) => createListMutation.mutate(data)}
            isLoading={createListMutation.isPending}
            onCancel={() => setShowListForm(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
