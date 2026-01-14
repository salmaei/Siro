// User Registration
import { supabase } from "../supabaseClient";

async function register(email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) throw error;

  return data;
}

// Login
async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;

  return data;
}

// All Tasks (fetch)
const { data: tasks, error } = await supabase
  .from("tasks")
  .select(`
    id, title, description, priority, completed,
    task_lists(name)
  `)
  .order("created_at", { ascending: false });

// Lists Tasks (fetch)
const { data: tasks } = await supabase
  .from("tasks")
  .select("*")
  .eq("list_id", listId);


// Create Task
async function addTask({ title, description, priority, list_id }) {
  const { data, error } = await supabase
    .from("tasks")
    .insert([
      {
        title,
        description,
        priority,
        list_id,
        user_id: (await supabase.auth.getUser()).data.user.id,
      },
    ])
    .select();

  if (error) throw error;
  return data[0];
}

// edit task
async function updateTask(id, updates) {
  const { error } = await supabase
    .from("tasks")
    .update(updates)
    .eq("id", id);

  if (error) throw error;
}

// mark completed
updateTask(id, { completed: !completed });

// delete task
async function deleteTask(id) {
  await supabase.from("tasks").delete().eq("id", id);
}

// Create List
async function addList(name) {
  const user = (await supabase.auth.getUser()).data.user;

  const { data, error } = await supabase
    .from("task_lists")
    .insert([{ name, user_id: user.id }])
    .select();

  if (error) throw error;
  return data[0];
}

// Light/Dark Mode Toggle
await supabase
  .from("profiles")
  .update({ theme })
  .eq("id", user.id);

// load theme on login
const { data: profile } = await supabase
  .from("profiles")
  .select("theme")
  .eq("id", user.id)
  .single();
