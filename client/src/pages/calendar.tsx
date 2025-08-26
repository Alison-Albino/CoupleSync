import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/header";
import EventForm from "@/components/event-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight, Plus, Heart, Calendar as CalendarIcon, Plane } from "lucide-react";
import type { Event } from "@shared/schema";

export default function Calendar() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showEventForm, setShowEventForm] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());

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

  const { data: events = [], isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
    retry: false,
  });

  const createEventMutation = useMutation({
    mutationFn: async (eventData: any) => {
      const response = await apiRequest("POST", "/api/events", eventData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      setShowEventForm(false);
      toast({
        title: "Success",
        description: "Event created successfully!",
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
        description: "Failed to create event. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "anniversary":
        return <Heart className="text-neuma-accent" size={16} />;
      case "travel":
        return <Plane className="text-neuma-success" size={16} />;
      default:
        return <CalendarIcon className="text-neuma-secondary" size={16} />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "anniversary":
        return "bg-neuma-accent";
      case "travel":
        return "bg-neuma-success";
      default:
        return "bg-neuma-secondary";
    }
  };

  // Generate calendar days
  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days = [];
    const currentDateObj = new Date(startDate);

    for (let i = 0; i < 42; i++) {
      const dayEvents = events.filter(event => {
        const eventDate = new Date(event.date);
        return eventDate.toDateString() === currentDateObj.toDateString();
      });

      days.push({
        date: new Date(currentDateObj),
        isCurrentMonth: currentDateObj.getMonth() === month,
        events: dayEvents,
      });

      currentDateObj.setDate(currentDateObj.getDate() + 1);
    }

    return days;
  };

  const calendarDays = generateCalendarDays();
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const upcomingEvents = events
    .filter(event => new Date(event.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Calendar View */}
            <div className="lg:col-span-2">
              <div className="neuma-card rounded-2xl p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-neuma-text" data-testid="text-current-month">
                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                  </h2>
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="neuma-button shadow-neuma-small p-2 rounded-xl text-neuma-text"
                      onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
                      data-testid="button-prev-month"
                    >
                      <ChevronLeft size={20} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="neuma-button shadow-neuma-small p-2 rounded-xl text-neuma-text"
                      onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
                      data-testid="button-next-month"
                    >
                      <ChevronRight size={20} />
                    </Button>
                  </div>
                </div>
                
                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-2 mb-4">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                    <div key={day} className="text-center text-sm font-medium text-neuma-text opacity-70 p-2">
                      {day}
                    </div>
                  ))}
                  
                  {calendarDays.map((day, index) => (
                    <div key={index} className="aspect-square p-1">
                      <div className={`neuma-button shadow-neuma-small rounded-lg h-full flex flex-col items-center justify-center text-sm transition-colors relative ${
                        day.isCurrentMonth ? 'text-neuma-text' : 'text-neuma-text opacity-30'
                      }`}>
                        <span className="text-xs">{day.date.getDate()}</span>
                        {day.events.length > 0 && (
                          <div className="absolute bottom-1 flex space-x-1">
                            {day.events.slice(0, 3).map((event, i) => (
                              <div
                                key={i}
                                className={`w-1.5 h-1.5 rounded-full ${getCategoryColor(event.category)}`}
                                data-testid={`event-indicator-${event.id}`}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Events Sidebar */}
            <div className="space-y-6">
              {/* Quick Add Event */}
              <div className="neuma-card rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-neuma-text mb-4" data-testid="text-quick-add">Quick Add Event</h3>
                <Button
                  onClick={() => setShowEventForm(true)}
                  className="w-full gradient-accent text-white py-3 rounded-xl font-semibold shadow-neuma-small hover:shadow-neuma transition-all duration-200"
                  data-testid="button-add-event"
                >
                  <Plus className="mr-2" size={16} />
                  Add Event
                </Button>
              </div>

              {/* Upcoming Events */}
              <div className="neuma-card rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-neuma-text mb-4" data-testid="text-upcoming-events">Upcoming Events</h3>
                {eventsLoading ? (
                  <p className="text-neuma-text opacity-70" data-testid="text-loading-events">Loading events...</p>
                ) : upcomingEvents.length === 0 ? (
                  <p className="text-neuma-text opacity-70" data-testid="text-no-events">No upcoming events. Add some special moments!</p>
                ) : (
                  <div className="space-y-3">
                    {upcomingEvents.map((event) => (
                      <div key={event.id} className="neuma-card shadow-neuma-small rounded-xl p-4" data-testid={`event-card-${event.id}`}>
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 ${getCategoryColor(event.category)} rounded-full`}></div>
                          <div className="flex-1">
                            <p className="font-semibold text-neuma-text text-sm" data-testid={`event-title-${event.id}`}>
                              {event.title}
                            </p>
                            <p className="text-xs text-neuma-text opacity-70" data-testid={`event-date-${event.id}`}>
                              {new Date(event.date).toLocaleDateString()}
                            </p>
                          </div>
                          {getCategoryIcon(event.category)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Event Form Dialog */}
      <Dialog open={showEventForm} onOpenChange={setShowEventForm}>
        <DialogContent className="neuma-card border-0">
          <DialogHeader>
            <DialogTitle className="text-neuma-text" data-testid="text-add-event-title">Add New Event</DialogTitle>
          </DialogHeader>
          <EventForm
            onSubmit={(data) => createEventMutation.mutate(data)}
            isLoading={createEventMutation.isPending}
            onCancel={() => setShowEventForm(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
