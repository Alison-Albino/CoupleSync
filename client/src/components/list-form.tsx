import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface ListFormProps {
  onSubmit: (data: any) => void;
  isLoading: boolean;
  onCancel: () => void;
}

export default function ListForm({ onSubmit, isLoading, onCancel }: ListFormProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "custom",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title" className="text-neuma-text">List Name</Label>
        <Input
          id="title"
          type="text"
          placeholder="Travel Wishlist"
          value={formData.title}
          onChange={(e) => handleChange("title", e.target.value)}
          className="neuma-input border-0 mt-1"
          required
          data-testid="input-list-title"
        />
      </div>

      <div>
        <Label htmlFor="category" className="text-neuma-text">Category</Label>
        <Select value={formData.category} onValueChange={(value) => handleChange("category", value)}>
          <SelectTrigger className="neuma-input border-0 mt-1" data-testid="select-list-category">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="travel">Travel</SelectItem>
            <SelectItem value="date-ideas">Date Ideas</SelectItem>
            <SelectItem value="goals">Goals</SelectItem>
            <SelectItem value="shopping">Shopping</SelectItem>
            <SelectItem value="custom">Custom</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="description" className="text-neuma-text">Description (optional)</Label>
        <Textarea
          id="description"
          placeholder="What is this list for?"
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          className="neuma-input border-0 mt-1 resize-none"
          rows={3}
          data-testid="textarea-list-description"
        />
      </div>

      <div className="flex space-x-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1 neuma-button shadow-neuma-small"
          data-testid="button-cancel-list"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isLoading || !formData.title}
          className="flex-1 gradient-accent text-white shadow-neuma-small hover:shadow-neuma transition-all duration-200"
          data-testid="button-submit-list"
        >
          {isLoading ? "Creating..." : "Create List"}
        </Button>
      </div>
    </form>
  );
}
