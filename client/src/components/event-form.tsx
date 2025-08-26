import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface EventFormProps {
  onSubmit: (data: any) => void;
  isLoading: boolean;
  onCancel: () => void;
}

export default function EventForm({ onSubmit, isLoading, onCancel }: EventFormProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    category: "anniversary",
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
        <Label htmlFor="title" className="text-neuma-text">Event Title</Label>
        <Input
          id="title"
          type="text"
          placeholder="Anniversary dinner"
          value={formData.title}
          onChange={(e) => handleChange("title", e.target.value)}
          className="neuma-input border-0 mt-1"
          required
          data-testid="input-event-title"
        />
      </div>

      <div>
        <Label htmlFor="date" className="text-neuma-text">Date</Label>
        <Input
          id="date"
          type="date"
          value={formData.date}
          onChange={(e) => handleChange("date", e.target.value)}
          className="neuma-input border-0 mt-1"
          required
          data-testid="input-event-date"
        />
      </div>

      <div>
        <Label htmlFor="time" className="text-neuma-text">Time (optional)</Label>
        <Input
          id="time"
          type="time"
          value={formData.time}
          onChange={(e) => handleChange("time", e.target.value)}
          className="neuma-input border-0 mt-1"
          data-testid="input-event-time"
        />
      </div>

      <div>
        <Label htmlFor="category" className="text-neuma-text">Category</Label>
        <Select value={formData.category} onValueChange={(value) => handleChange("category", value)}>
          <SelectTrigger className="neuma-input border-0 mt-1" data-testid="select-event-category">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="anniversary">Anniversary</SelectItem>
            <SelectItem value="date-night">Date Night</SelectItem>
            <SelectItem value="special-moment">Special Moment</SelectItem>
            <SelectItem value="travel">Travel</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="description" className="text-neuma-text">Description (optional)</Label>
        <Textarea
          id="description"
          placeholder="Special notes about this event..."
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          className="neuma-input border-0 mt-1 resize-none"
          rows={3}
          data-testid="textarea-event-description"
        />
      </div>

      <div className="flex space-x-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1 neuma-button shadow-neuma-small"
          data-testid="button-cancel-event"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isLoading || !formData.title || !formData.date}
          className="flex-1 gradient-accent text-white shadow-neuma-small hover:shadow-neuma transition-all duration-200"
          data-testid="button-submit-event"
        >
          {isLoading ? "Creating..." : "Create Event"}
        </Button>
      </div>
    </form>
  );
}
