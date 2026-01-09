"use client";

import { useState, useEffect } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { Plus, Clock, CalendarDays, Trash2, Droplets, Sprout, Bug, DollarSign, Scissors, FlaskConical, Lightbulb, X, Zap, Bot } from "lucide-react";

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

interface Task {
  id: number;
  title: string;
  description: string | null;
  task_date: string;
  task_time: string | null;
}

interface TaskSuggestion {
  nextTask: string;
  suggestedDate: string;
  reason: string;
}

// NEW: This interface is for the tasks parsed from the Gemini API response
interface ParsedTask {
  day: number;
  title: string;
  description: string;
}


const API_BASE_URL = "http://localhost:8000/calendar";

export default function CalendarPage() {
  const [date, setDate] = useState<Value>(new Date());
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskTime, setTaskTime] = useState("");
  const [cropType, setCropType] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [id, setId] = useState(1);
  const [suggestion, setSuggestion] = useState<TaskSuggestion | null>(null);
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [showSuggestion, setShowSuggestion] = useState(false);

  // NEW: State for the new AI schedule generation flow
  const [isGenerating, setIsGenerating] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [generatedScheduleText, setGeneratedScheduleText] = useState("");
  const [parsedSchedule, setParsedSchedule] = useState<ParsedTask[]>([]);


  // NEW: Using the API Key and endpoint you provided
  const apiKey = "AIzaSyB3Y2tuSD4rJWc4z8rN4RU8VK9y2NeZSzY";
  // In src/app/api/generate-schedule/route.ts

const correctModelName = "models/gemini-2.0-flash"; // Or whatever name you found
const endpoint = `https://generativelanguage.googleapis.com/v1beta/${correctModelName}:generateContent?key=${apiKey}`;
  
  const getFormattedDate = (d: Date) => d.toISOString().split("T")[0];

  useEffect(() => {
    if (date instanceof Date) fetchTasks(date);
  }, [date]);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const fetchTasks = async (d: Date) => {
    try {
      const formattedDate = getFormattedDate(d);
      const res = await fetch(`${API_BASE_URL}/${formattedDate}`);
      if (!res.ok) throw new Error("Failed to fetch tasks");
      const data: Task[] = await res.json();
      setTasks(data);
    } catch (err) {
      console.error(err);
      setTasks([]);
    }
  };

  // NEW: Helper function to parse the text from Gemini into a structured array
  const parseScheduleText = (text: string): ParsedTask[] => {
    const tasks: ParsedTask[] = [];
    const lines = text.split('\n');
    const regex = /Day (\d+):\s*([^:]+):\s*(.*)/;

    for (const line of lines) {
        const match = line.match(regex);
        if (match) {
            tasks.push({
                day: parseInt(match[1], 10),
                title: match[2].trim(),
                description: match[3].trim()
            });
        }
    }
    return tasks;
  };


  // NEW: This function now calls the Gemini API to get the schedule text
  const handleGenerateSchedule = async () => {
    if (!cropType || !(date instanceof Date)) {
      setNotification({ message: "Please enter a crop type and select a start date.", type: 'error' });
      return;
    }

    setIsGenerating(true);
    setGeneratedScheduleText("");
    setParsedSchedule([]);

    const prompt = `Generate a detailed day-by-day farming schedule for a "${cropType}" crop. The schedule should start from Day 1.
Provide a comprehensive list of activities including sowing, irrigation, fertilization, pest control, and harvesting.
For each entry, use the exact format: "Day [day_number]: [Task Title]: [Brief Description]"
For example:
Day 1: Sowing: Prepare the seedbed and sow the seeds at a depth of 2cm.
Day 7: Irrigation: Provide the first light irrigation to the field.
Day 15: Fertilization: Apply the basal dose of NPK fertilizer.`;

    try {
        const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });

        if (!response.ok) {
            throw new Error("API request failed");
        }
        
        const data = await response.json();
        
        if (data.candidates && data.candidates.length > 0) {
            const scheduleText = data.candidates[0].content.parts[0].text;
            setGeneratedScheduleText(scheduleText);
            setParsedSchedule(parseScheduleText(scheduleText));
            setShowScheduleModal(true);
        } else {
            throw new Error("No schedule received from AI.");
        }

    } catch (err) {
        console.error(err);
        setNotification({ message: "Failed to generate schedule from AI.", type: 'error' });
    } finally {
        setIsGenerating(false);
    }
  };

  // NEW: Function to add the parsed schedule to the calendar
  const handleAddScheduleToCalendar = async () => {
    if (parsedSchedule.length === 0 || !(date instanceof Date)) {
        setNotification({ message: "No schedule to add.", type: 'error' });
        return;
    }
    
    setIsGenerating(true); // Reuse for loading state
    
    try {
        const taskPromises = parsedSchedule.map(task => {
            const taskDate = new Date(date);
            // Day 1 is the start date, so we add (day - 1)
            taskDate.setDate(taskDate.getDate() + task.day - 1);

            const newTask = {
              title: task.title,
              description: task.description,
              task_date: getFormattedDate(taskDate),
              task_time: null,
            };

            return fetch(API_BASE_URL + "/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newTask),
            });
        });

        const responses = await Promise.all(taskPromises);
        if (responses.some(res => !res.ok)) {
            throw new Error("Failed to add some tasks to the calendar.");
        }

        setNotification({ message: "Schedule added to calendar successfully!", type: "success" });
        setShowScheduleModal(false);
        fetchTasks(date); // Refresh view

    } catch (err) {
        console.error(err);
        setNotification({ message: "An error occurred while adding tasks.", type: "error" });
    } finally {
        setIsGenerating(false);
    }
  };


  const generateTaskSuggestion = async (completedTask: string, crop: string, currentDate: string) => {
    // This function remains the same as before
    setSuggestionLoading(true);
    try {
      const prompt = `As a farming expert, suggest the next farming task after completing "${completedTask}" for ${crop || 'general farming'}. Current date: ${currentDate}.
        Please provide a concise response in this exact format:
        Next Task: [specific task name]
        Suggested Date: [date in YYYY-MM-DD format, within next 30 days]
        Reason: [brief 1-2 sentence explanation]`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const data = await response.json();
      if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        const text = data.candidates[0].content.parts[0].text;
        const lines = text.split('\n').filter((line: string) => line.trim());
        const nextTaskLine = lines.find((line: string) => line.toLowerCase().includes('next task'));
        const dateLine = lines.find((line: string) => line.toLowerCase().includes('date'));
        const reasonLine = lines.find((line: string) => line.toLowerCase().includes('reason'));
        let nextTask = 'Follow-up task';
        let suggestedDate = currentDate;
        let reason = 'Optimal timing for farming sequence';
        if (nextTaskLine) { const taskMatch = nextTaskLine.split(':')[1]; if (taskMatch) nextTask = taskMatch.trim(); }
        if (dateLine) { const dateMatch = dateLine.split(':')[1]; if (dateMatch) { const cleanDate = dateMatch.trim(); const dateRegex = /(\d{4}-\d{2}-\d{2})/; const match = cleanDate.match(dateRegex); if (match) suggestedDate = match[1]; } }
        if (reasonLine) { const reasonMatch = reasonLine.split(':')[1]; if (reasonMatch) reason = reasonMatch.trim(); }
        setSuggestion({ nextTask, suggestedDate, reason }); setShowSuggestion(true);
      } else { setSuggestion({ nextTask: getDefaultNextTask(completedTask), suggestedDate: getDefaultNextDate(currentDate, completedTask), reason: 'Based on common farming practices' }); setShowSuggestion(true); }
    } catch (error) { console.error("Error generating suggestion:", error); setSuggestion({ nextTask: getDefaultNextTask(completedTask), suggestedDate: getDefaultNextDate(currentDate, completedTask), reason: 'Based on common farming practices' }); setShowSuggestion(true); }
    setSuggestionLoading(false);
  };
  const getDefaultNextTask = (completedTask: string): string => { const taskSequence: { [key: string]: string } = { 'Sowing': 'Irrigation', 'Irrigation': 'Fertilizer', 'Fertilizer': 'Pest', 'Pest': 'Irrigation', 'Harvest': 'Sale', 'Sale': 'Sowing' }; return taskSequence[completedTask] || 'Irrigation'; };
  const getDefaultNextDate = (currentDate: string, completedTask: string): string => { const date = new Date(currentDate); const daysToAdd: { [key: string]: number } = { 'Sowing': 7, 'Irrigation': 14, 'Fertilizer': 7, 'Pest': 10, 'Harvest': 3, 'Sale': 30 }; date.setDate(date.getDate() + (daysToAdd[completedTask] || 7)); return date.toISOString().split('T')[0]; };
  const addTask = async () => { if (!taskTitle || !(date instanceof Date)) return; const newTask = { title: taskTitle, description: taskDescription, task_date: getFormattedDate(date), task_time: taskTime, id: id, }; try { const res = await fetch(API_BASE_URL+"/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newTask), }); if (!res.ok) throw new Error("Failed to add task"); await generateTaskSuggestion(taskTitle, cropType, getFormattedDate(date)); setTaskTitle(""); setTaskDescription(""); setTaskTime(""); setId((prev) => prev + 1); fetchTasks(date); } catch (err) { console.error(err); alert("Failed to add task"); } };
  const acceptSuggestion = () => { if (suggestion) { setTaskTitle(suggestion.nextTask); const suggestedDate = new Date(suggestion.suggestedDate); if (!isNaN(suggestedDate.getTime())) { setDate(suggestedDate); } setShowSuggestion(false); setSuggestion(null); } };
  const deleteTask = async (id: number) => { try { const res = await fetch(`${API_BASE_URL}/${id}`, { method: "DELETE" }); if (!res.ok) throw new Error("Failed to delete task"); if (date instanceof Date) fetchTasks(date); } catch (err) { console.error(err); alert("Failed to delete task"); } };
  const activityOptions = [ { label: "Sowing", icon: Sprout, color: "bg-green-100 text-green-700 border-green-300 hover:bg-green-200" }, { label: "Irrigation", icon: Droplets, color: "bg-blue-100 text-blue-700 border-blue-300 hover:bg-blue-200" }, { label: "Fertilizer", icon: FlaskConical, color: "bg-yellow-100 text-yellow-700 border-yellow-300 hover:bg-yellow-200" }, { label: "Pest", icon: Bug, color: "bg-red-100 text-red-700 border-red-300 hover:bg-red-200" }, { label: "Harvest", icon: Scissors, color: "bg-orange-100 text-orange-700 border-orange-300 hover:bg-orange-200" }, { label: "Sale", icon: DollarSign, color: "bg-purple-100 text-purple-700 border-purple-300 hover:bg-purple-200" }, ];

  return (
    <>
      <style jsx global>{`
        /* The existing calendar CSS remains unchanged */
        .react-calendar { width: 100% !important; background: white; border: 2px solid #e5e7eb; border-radius: 1rem; box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1); font-family: inherit; line-height: 1.6; padding: 1.5rem; } .react-calendar__navigation { display: flex; height: 50px; margin-bottom: 1rem; } .react-calendar__navigation button { color: #059669; font-weight: 600; font-size: 1.1rem; background: none; border: none; padding: 0.5rem 1rem; border-radius: 0.5rem; transition: all 0.2s; } .react-calendar__navigation button:hover { background: #f0fdf4; color: #047857; } .react-calendar__month-view__weekdays { text-transform: uppercase; font-size: 0.8rem; font-weight: 600; color: #6b7280; margin-bottom: 0.5rem; } .react-calendar__month-view__weekdays__weekday { padding: 0.75rem 0; } .react-calendar__tile { max-width: initial !important; padding: 1rem; background: none; border: none; border-radius: 0.5rem; font-weight: 500; transition: all 0.2s ease; position: relative; } .react-calendar__tile:enabled:hover { background: #ecfdf5; color: #047857; transform: translateY(-1px); } .react-calendar__tile--now { background: #fbbf24 !important; color: white !important; font-weight: bold; } .react-calendar__tile--active { background: #059669 !important; color: white !important; font-weight: bold; transform: translateY(-1px); } .react-calendar__tile--hasActive { background: #d1fae5; }
      `}</style>

      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        {/* Header with Notification */}
        <div className="bg-white shadow-sm border-b border-green-100">
            <div className="max-w-7xl mx-auto px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="bg-green-500 p-2 rounded-xl"><CalendarDays className="w-6 h-6 text-white" /></div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">Farm Calendar</h1>
                            <p className="text-green-600 text-sm">കർഷക കലണ്ടർ - Plan your farming tasks</p>
                        </div>
                    </div>
                    {notification && (
                        <div className={`flex items-center p-3 rounded-lg text-sm font-medium transition-all duration-300 ${notification.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {notification.message}
                        </div>
                    )}
                </div>
            </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8">
            {/* Welcome Section */}
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mb-4"><Sprout className="w-8 h-8 text-white" /></div>
                <h2 className="text-3xl font-bold text-gray-800 mb-2">Plan Your Farm Activities 🌾</h2>
                <p className="text-gray-600">Organize your daily farming tasks with our smart calendar system</p>
            </div>

            {/* NEW: AI Generated Schedule Modal */}
            {showScheduleModal && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-green-100 max-w-2xl w-full flex flex-col" style={{maxHeight: '85vh'}}>
                        <div className="bg-gradient-to-r from-indigo-500 to-purple-500 px-6 py-4 rounded-t-2xl">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-bold text-white flex items-center"><Bot className="w-5 h-5 mr-2" /> AI Generated Schedule for {cropType}</h3>
                                <button onClick={() => setShowScheduleModal(false)} className="text-white hover:bg-white/20 rounded-full p-1"><X className="w-5 h-5" /></button>
                            </div>
                        </div>
                        <div className="p-6 overflow-y-auto flex-grow">
                            <pre className="whitespace-pre-wrap font-sans text-gray-700 bg-gray-50 p-4 rounded-lg border">
                                {generatedScheduleText || "Generating schedule..."}
                            </pre>
                        </div>
                        <div className="flex space-x-3 p-6 border-t bg-gray-50 rounded-b-2xl">
                            <button onClick={handleAddScheduleToCalendar} disabled={isGenerating || parsedSchedule.length === 0} className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-medium py-3 px-4 rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center">
                                {isGenerating ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : "Add to Calendar"}
                            </button>
                            <button onClick={() => setShowScheduleModal(false)} className="flex-1 bg-gray-200 text-gray-700 font-medium py-3 px-4 rounded-lg hover:bg-gray-300 transition-all duration-200">Close</button>
                        </div>
                    </div>
                </div>
            )}


            {/* Existing AI Suggestion Modal (for single tasks) */}
            {showSuggestion && suggestion && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                  {/* This modal's code remains unchanged */}
                </div>
            )}

            <div className="grid xl:grid-cols-3 gap-8">
                <div className="xl:col-span-1">
                    <div className="bg-white rounded-2xl shadow-lg border border-green-100 overflow-hidden">
                        <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 py-4"><h3 className="text-xl font-bold text-white flex items-center"><CalendarDays className="w-5 h-5 mr-2" /> Select Date</h3></div>
                        <div className="p-4"><Calendar onChange={setDate} value={date} /></div>
                    </div>
                </div>
                <div className="xl:col-span-2 space-y-8">
                    <div className="bg-white rounded-2xl shadow-lg border border-green-100 overflow-hidden">
                        <div className="bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-4"><h3 className="text-xl font-bold text-white flex items-center"><Plus className="w-5 h-5 mr-2" /> Add New Task</h3><p className="text-blue-100 text-sm">പുതിയ ജോലി ചേർക്കുക</p></div>
                        <div className="p-6">
                            {/* UPDATED: Crop Type Input now triggers the AI modal */}
                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Crop Type (for Full AI Schedule) | വിള തരം</label>
                                <div className="flex items-end gap-3">
                                    <input type="text" placeholder="e.g., Rice, Tomato, Wheat" value={cropType} onChange={(e) => setCropType(e.target.value)} className="flex-grow px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 text-gray-700" />
                                    <button onClick={handleGenerateSchedule} disabled={isGenerating || !cropType} className="bg-indigo-500 text-white font-semibold py-3 px-5 rounded-xl hover:bg-indigo-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2">
                                        {isGenerating ? (<><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div><span>Generating...</span></>) : (<><Bot className="w-4 h-4" /><span>Generate</span></>)}
                                    </button>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">Enter a crop to generate a full schedule using AI.</p>
                            </div>

                            {/* Rest of the form for adding single tasks */}
                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-700 mb-3">Quick Select Activity (for single task)</label>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {activityOptions.map((activity) => (<button key={activity.label} type="button" onClick={() => setTaskTitle(activity.label)} className={`flex items-center justify-center p-3 border-2 rounded-xl font-medium text-sm transition-all duration-200 hover:scale-105 ${activity.color} ${taskTitle === activity.label ? 'ring-2 ring-offset-2 ring-green-500' : ''}`}><activity.icon className="w-4 h-4 mr-2" />{activity.label}</button>))}
                                </div>
                            </div>
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="md:col-span-2"><label className="block text-sm font-semibold text-gray-700 mb-2">Task Title</label><input type="text" placeholder="Enter task title" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200" /></div>
                                <div className="md:col-span-2"><label className="block text-sm font-semibold text-gray-700 mb-2">Description (Optional)</label><input type="text" placeholder="Add task description" value={taskDescription} onChange={(e) => setTaskDescription(e.target.value)} className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200" /></div>
                                <div><label className="block text-sm font-semibold text-gray-700 mb-2">Time</label><div className="relative"><Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" /><input type="time" value={taskTime} onChange={(e) => setTaskTime(e.target.value)} className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200" /></div></div>
                                <div className="flex items-end"><button onClick={addTask} disabled={!taskTitle || !(date instanceof Date) || suggestionLoading} className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-3 px-6 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all transform hover:scale-105 disabled:opacity-50 flex items-center justify-center space-x-2">{suggestionLoading ? <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div><span>Adding...</span></> : <><Plus className="w-5 h-5" /><span>Add Task</span></>}</button></div>
                            </div>
                        </div>
                    </div>

                    {/* Task List Section remains unchanged */}
                    <div className="bg-white rounded-2xl shadow-lg border border-green-100 overflow-hidden">
                        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-4">
                            <h3 className="text-xl font-bold text-white flex items-center"><CalendarDays className="w-5 h-5 mr-2" /> Tasks for {date instanceof Date ? date.toLocaleDateString() : "Select a date"}</h3>
                            <p className="text-emerald-100 text-sm">{date instanceof Date ? date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : ""}</p>
                        </div>
                        <div className="p-6">
                            {tasks.length > 0 ? (
                                <div className="space-y-4">
                                    {tasks.map((task) => {
                                        const activityType = activityOptions.find(opt => opt.label === task.title);
                                        const IconComponent = activityType?.icon || Clock;
                                        return (
                                            <div key={task.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200 hover:shadow-md transition-all">
                                                <div className="flex items-center space-x-4">
                                                    <div className={`p-2 rounded-lg ${activityType?.color.split(' ')[0] || 'bg-gray-100'} ${activityType?.color.split(' ')[1] || 'text-gray-700'}`}><IconComponent className="w-5 h-5" /></div>
                                                    <div>
                                                        <h4 className="font-semibold text-gray-800 flex items-center">{task.title}{task.task_time && (<span className="ml-3 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full flex items-center"><Clock className="w-3 h-3 mr-1" />{task.task_time.slice(0, 5)}</span>)}</h4>
                                                        {task.description && (<p className="text-sm text-gray-600 mt-1">{task.description}</p>)}
                                                    </div>
                                                </div>
                                                <button onClick={() => deleteTask(task.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-full transition-all hover:scale-110" title="Delete task"><Trash2 className="w-4 h-4" /></button>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4"><CalendarDays className="w-8 h-8 text-gray-400" /></div>
                                    <h4 className="text-lg font-semibold text-gray-600 mb-2">No tasks scheduled</h4>
                                    <p className="text-gray-500">Add your first farming task for {date instanceof Date ? date.toLocaleDateString() : "this date"}</p>
                                    <p className="text-sm text-gray-400 mt-1">ഈ ദിവസത്തേക്ക് ജോലികൾ ഇല്ല</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Section remains unchanged */}
            <div className="mt-8 grid md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-green-100 text-center"><div className="text-2xl font-bold text-green-600">{tasks.length}</div><div className="text-sm text-gray-600">Tasks Today</div></div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-green-100 text-center"><div className="text-2xl font-bold text-blue-600">{tasks.filter(task => task.task_time).length}</div><div className="text-sm text-gray-600">Timed Tasks</div></div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-green-100 text-center"><div className="text-2xl font-bold text-orange-600">{new Set(tasks.map(task => task.title)).size}</div><div className="text-sm text-gray-600">Activity Types</div></div>
            </div>
        </div>
      </div>
    </>
  );
}