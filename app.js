const SUPABASE_URL =
"https://sijhluaqiegdxupppxuq.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
"sb_publishable_346m1QYoIW3XM0qQ_abduA_c_40AHqX";

const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

window.onload = () => {
    getTodos();
};

async function addTodo() {

    const input = document.getElementById("todoInput");

    const title = input.value.trim();

    if(!title){
        alert("Please enter a todo");
        return;
    }

    const { error } = await supabaseClient
    .from("todos")
    .insert([
        {
            title,
            is_completed:false
        }
    ]);

    if(error){
        console.error(error);
        alert(error.message);
        return;
    }

    input.value = "";

    getTodos();
}

async function getTodos(){

    const todoList =
    document.getElementById("todoList");

    todoList.innerHTML =
    '<div class="loader">Loading...</div>';

    const { data, error } =
    await supabaseClient
    .from("todos")
    .select("*")
    .order("id",{ascending:false});

    if(error){
        console.error(error);
        todoList.innerHTML =
        "<p>Error Loading Todos</p>";
        return;
    }

    if(data.length === 0){
        todoList.innerHTML =
        "<p>No todos found.</p>";
        return;
    }

    todoList.innerHTML =
    data.map(todo => `
        <div class="todo-item">

            <div class="todo-left">

                <input
                    type="checkbox"
                    ${todo.is_completed ? "checked" : ""}
                    onchange="toggleComplete(${todo.id}, this.checked)"
                >

                <span class="${todo.is_completed ? "completed" : ""}">
                    ${todo.title}
                </span>

            </div>

            <div class="actions">

                <i
                    class="fa-solid fa-pen"
                    onclick='editTodo(${todo.id}, ${JSON.stringify(todo.title)})'
                ></i>

                <i
                    class="fa-solid fa-trash"
                    onclick="deleteTodo(${todo.id})"
                ></i>

            </div>

        </div>
    `).join("");
}

async function editTodo(id, oldTitle){

    const newTitle =
    prompt("Edit Todo", oldTitle);

    if(!newTitle) return;

    const { error } =
    await supabaseClient
    .from("todos")
    .update({
        title:newTitle
    })
    .eq("id", id);

    if(error){
        console.error(error);
        return;
    }

    getTodos();
}

async function deleteTodo(id){

    const check =
    confirm("Delete this todo?");

    if(!check) return;

    const { error } =
    await supabaseClient
    .from("todos")
    .delete()
    .eq("id", id);

    if(error){
        console.error(error);
        return;
    }

    getTodos();
}

async function toggleComplete(id, completed){

    const { error } =
    await supabaseClient
    .from("todos")
    .update({
        is_completed:completed
    })
    .eq("id", id);

    if(error){
        console.error(error);
        return;
    }

    getTodos();
}

document
.getElementById("todoInput")
.addEventListener("keypress", function(e){

    if(e.key === "Enter"){
        addTodo();
    }

});