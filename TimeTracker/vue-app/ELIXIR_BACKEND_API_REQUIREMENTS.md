# 🚀 **ELIXIR BACKEND API REQUIREMENTS**
## **Gotham Time Manager - Phoenix/PostgreSQL Implementation**

---

## 📋 **OVERVIEW**

This document outlines the Elixir/Phoenix backend APIs required for the Gotham Time Manager application, including database schemas, Phoenix contexts, and API endpoints optimized for PostgreSQL.

---

## 🗄️ **DATABASE SCHEMA (PostgreSQL)**

### **Core Tables**

```sql
-- Users and Authentication
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('employee', 'manager', 'general_manager')),
  department VARCHAR(100),
  position VARCHAR(100),
  hire_date DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- User Authentication
CREATE TABLE user_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  password_hash VARCHAR(255) NOT NULL,
  password_reset_token VARCHAR(255),
  password_reset_expires TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Clock Sessions
CREATE TABLE clock_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  clock_in TIMESTAMP NOT NULL,
  clock_out TIMESTAMP,
  work_type VARCHAR(20) DEFAULT 'regular' CHECK (work_type IN ('regular', 'night_shift', 'overtime', 'on_call')),
  billable BOOLEAN DEFAULT true,
  project VARCHAR(255),
  notes TEXT,
  location VARCHAR(255),
  device VARCHAR(20) DEFAULT 'web' CHECK (device IN ('web', 'mobile', 'kiosk')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Working Times
CREATE TABLE working_times (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP NOT NULL,
  work_type VARCHAR(20) DEFAULT 'regular',
  billable BOOLEAN DEFAULT true,
  project VARCHAR(255),
  notes TEXT,
  justification_required BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Teams
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  manager_id UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Team Memberships
CREATE TABLE team_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(20) DEFAULT 'member',
  joined_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(team_id, user_id)
);

-- Leave Requests
CREATE TABLE leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('vacation', 'sick', 'personal', 'emergency')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  approver_id UUID REFERENCES users(id),
  approval_date TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Time Justifications
CREATE TABLE time_justifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  working_time_id UUID REFERENCES working_times(id) ON DELETE CASCADE,
  reason VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  approver_id UUID REFERENCES users(id),
  approval_date TIMESTAMP,
  attachments TEXT[], -- Array of file paths
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Schedules
CREATE TABLE schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  constraints JSONB, -- Store shift constraints as JSON
  special_events JSONB, -- Store special events as JSON
  auto_generate BOOLEAN DEFAULT true,
  fair_distribution BOOLEAN DEFAULT true,
  avoid_conflicts BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Shifts
CREATE TABLE shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_id UUID REFERENCES schedules(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  type VARCHAR(20) DEFAULT 'regular' CHECK (type IN ('regular', 'night_shift', 'overtime')),
  status VARCHAR(20) DEFAULT 'unassigned' CHECK (status IN ('assigned', 'unassigned', 'conflict')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Payroll Records
CREATE TABLE payroll_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  base_rate DECIMAL(10,2) NOT NULL,
  regular_hours DECIMAL(8,2) DEFAULT 0,
  night_shift_hours DECIMAL(8,2) DEFAULT 0,
  overtime_hours DECIMAL(8,2) DEFAULT 0,
  regular_pay DECIMAL(10,2) DEFAULT 0,
  night_shift_pay DECIMAL(10,2) DEFAULT 0,
  overtime_pay DECIMAL(10,2) DEFAULT 0,
  total_pay DECIMAL(10,2) DEFAULT 0,
  comp_time_hours DECIMAL(8,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Accessibility Settings
CREATE TABLE accessibility_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  settings JSONB NOT NULL, -- Store all accessibility settings as JSON
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Integration Settings
CREATE TABLE integration_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) UNIQUE NOT NULL,
  settings JSONB NOT NULL,
  is_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Audit Logs
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(50) NOT NULL,
  resource_id UUID,
  changes JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL,
  is_read BOOLEAN DEFAULT false,
  data JSONB, -- Additional notification data
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for Performance
CREATE INDEX idx_clock_sessions_user_id ON clock_sessions(user_id);
CREATE INDEX idx_clock_sessions_clock_in ON clock_sessions(clock_in);
CREATE INDEX idx_working_times_user_id ON working_times(user_id);
CREATE INDEX idx_working_times_start_time ON working_times(start_time);
CREATE INDEX idx_leave_requests_user_id ON leave_requests(user_id);
CREATE INDEX idx_leave_requests_status ON leave_requests(status);
CREATE INDEX idx_time_justifications_user_id ON time_justifications(user_id);
CREATE INDEX idx_time_justifications_status ON time_justifications(status);
CREATE INDEX idx_schedules_team_id ON schedules(team_id);
CREATE INDEX idx_shifts_schedule_id ON shifts(schedule_id);
CREATE INDEX idx_shifts_user_id ON shifts(user_id);
CREATE INDEX idx_payroll_records_user_id ON payroll_records(user_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
```

---

## 🏗️ **PHOENIX CONTEXTS**

### **1. Accounts Context**
```elixir
# lib/gotham_time_manager/accounts.ex
defmodule GothamTimeManager.Accounts do
  @moduledoc """
  The Accounts context for user management and authentication.
  """

  import Ecto.Query, warn: false
  alias GothamTimeManager.Repo
  alias GothamTimeManager.Accounts.{User, UserCredential}

  # User CRUD operations
  def list_users, do: Repo.all(User)
  def get_user!(id), do: Repo.get!(User, id)
  def create_user(attrs \\ %{}), do: User.changeset(%User{}, attrs) |> Repo.insert()
  def update_user(%User{} = user, attrs), do: user |> User.changeset(attrs) |> Repo.update()
  def delete_user(%User{} = user), do: Repo.delete(user)

  # Authentication
  def authenticate_user(email, password) do
    user = Repo.get_by(User, email: email)
    if user && verify_password(password, user.credential.password_hash) do
      {:ok, user}
    else
      {:error, :invalid_credentials}
    end
  end

  defp verify_password(password, password_hash) do
    Bcrypt.verify_pass(password, password_hash)
  end
end
```

### **2. TimeTracking Context**
```elixir
# lib/gotham_time_manager/time_tracking.ex
defmodule GothamTimeManager.TimeTracking do
  @moduledoc """
  The TimeTracking context for clock sessions and working times.
  """

  import Ecto.Query, warn: false
  alias GothamTimeManager.Repo
  alias GothamTimeManager.TimeTracking.{ClockSession, WorkingTime}

  # Clock Session operations
  def get_current_session(user_id) do
    from(s in ClockSession,
      where: s.user_id == ^user_id and is_nil(s.clock_out),
      order_by: [desc: s.clock_in],
      limit: 1
    ) |> Repo.one()
  end

  def clock_in(user_id, attrs \\ %{}) do
    %ClockSession{}
    |> ClockSession.changeset(Map.put(attrs, :user_id, user_id))
    |> Repo.insert()
  end

  def clock_out(session_id) do
    session = Repo.get!(ClockSession, session_id)
    session
    |> ClockSession.changeset(%{clock_out: DateTime.utc_now()})
    |> Repo.update()
  end

  # Working Times operations
  def list_working_times(user_id, start_date \\ nil, end_date \\ nil) do
    query = from(w in WorkingTime, where: w.user_id == ^user_id)
    
    query = case {start_date, end_date} do
      {nil, nil} -> query
      {start, nil} -> from(w in query, where: w.start_time >= ^start)
      {nil, end_date} -> from(w in query, where: w.end_time <= ^end_date)
      {start, end_date} -> from(w in query, where: w.start_time >= ^start and w.end_time <= ^end_date)
    end
    
    Repo.all(query)
  end
end
```

### **3. Payroll Context**
```elixir
# lib/gotham_time_manager/payroll.ex
defmodule GothamTimeManager.Payroll do
  @moduledoc """
  The Payroll context for compensation calculations.
  """

  import Ecto.Query, warn: false
  alias GothamTimeManager.Repo
  alias GothamTimeManager.Payroll.PayrollRecord

  def calculate_payroll(user_id, start_date, end_date, pay_rates) do
    working_times = TimeTracking.list_working_times(user_id, start_date, end_date)
    
    calculations = Enum.reduce(working_times, %{
      regular_hours: 0,
      night_shift_hours: 0,
      overtime_hours: 0,
      regular_pay: 0,
      night_shift_pay: 0,
      overtime_pay: 0
    }, fn wt, acc ->
      hours = calculate_hours(wt.start_time, wt.end_time)
      multiplier = get_multiplier(wt.work_type, pay_rates)
      
      case wt.work_type do
        "night_shift" ->
          %{acc | 
            night_shift_hours: acc.night_shift_hours + hours,
            night_shift_pay: acc.night_shift_pay + (hours * pay_rates.base_rate * multiplier)
          }
        "overtime" ->
          %{acc |
            overtime_hours: acc.overtime_hours + hours,
            overtime_pay: acc.overtime_pay + (hours * pay_rates.base_rate * multiplier)
          }
        _ ->
          %{acc |
            regular_hours: acc.regular_hours + hours,
            regular_pay: acc.regular_pay + (hours * pay_rates.base_rate)
          }
      end
    end)
    
    total_pay = calculations.regular_pay + calculations.night_shift_pay + calculations.overtime_pay
    
    Map.put(calculations, :total_pay, total_pay)
  end

  defp calculate_hours(start_time, end_time) do
    DateTime.diff(end_time, start_time, :second) / 3600
  end

  defp get_multiplier(work_type, pay_rates) do
    case work_type do
      "night_shift" -> pay_rates.night_shift_multiplier
      "overtime" -> pay_rates.overtime_multiplier
      _ -> 1.0
    end
  end
end
```

---

## 🌐 **PHOENIX ROUTES**

### **Router Configuration**
```elixir
# lib/gotham_time_manager_web/router.ex
defmodule GothamTimeManagerWeb.Router do
  use GothamTimeManagerWeb, :router

  pipeline :api do
    plug :accepts, ["json"]
    plug :fetch_session
    plug :fetch_flash
    plug :protect_from_forgery
  end

  pipeline :auth do
    plug GothamTimeManagerWeb.Auth.Pipeline
  end

  scope "/api/v1", GothamTimeManagerWeb do
    pipe_through [:api, :auth]

    # Authentication
    post "/auth/login", AuthController, :login
    post "/auth/logout", AuthController, :logout
    post "/auth/refresh", AuthController, :refresh
    get "/auth/me", AuthController, :me

    # Users
    resources "/users", UserController, except: [:new, :edit]
    get "/users/:id/permissions", UserController, :permissions
    put "/users/:id/permissions", UserController, :update_permissions

    # Time Tracking
    get "/clocks/:user_id", ClockController, :index
    post "/clocks/:user_id/toggle", ClockController, :toggle
    get "/clocks/:user_id/current", ClockController, :current
    put "/clocks/:user_id/correct", ClockController, :correct

    # Working Times
    resources "/working-times", WorkingTimeController, except: [:new, :edit]
    get "/working-times/:user_id", WorkingTimeController, :by_user

    # Teams
    resources "/teams", TeamController, except: [:new, :edit]
    post "/teams/:id/members", TeamController, :add_member
    delete "/teams/:id/members/:user_id", TeamController, :remove_member

    # Leave Requests
    resources "/leave-requests", LeaveRequestController, except: [:new, :edit]
    get "/leave-requests/pending/:manager_id", LeaveRequestController, :pending
    post "/leave-requests/:id/approve", LeaveRequestController, :approve
    post "/leave-requests/:id/reject", LeaveRequestController, :reject

    # Time Justifications
    resources "/time-justifications", TimeJustificationController, except: [:new, :edit]
    get "/time-justifications/pending/:manager_id", TimeJustificationController, :pending
    post "/time-justifications/:id/approve", TimeJustificationController, :approve
    post "/time-justifications/:id/reject", TimeJustificationController, :reject

    # Schedules
    resources "/schedules", ScheduleController, except: [:new, :edit]
    post "/schedules/generate", ScheduleController, :generate
    post "/schedules/:id/publish", ScheduleController, :publish
    get "/schedules/:id/conflicts", ScheduleController, :conflicts

    # Shifts
    resources "/shifts", ShiftController, except: [:new, :edit]
    post "/shifts/:id/assign", ShiftController, :assign
    post "/shifts/:id/swap", ShiftController, :swap

    # Payroll
    get "/payroll/:user_id", PayrollController, :show
    post "/payroll/calculate", PayrollController, :calculate
    post "/payroll/export", PayrollController, :export
    get "/payroll/:user_id/payslips", PayrollController, :payslips
    post "/payroll/:user_id/payslips", PayrollController, :generate_payslip

    # Accessibility
    get "/accessibility/:user_id", AccessibilityController, :show
    put "/accessibility/:user_id", AccessibilityController, :update

    # Integrations
    resources "/integrations", IntegrationController, except: [:new, :edit]
    get "/integrations/bat-signal", IntegrationController, :bat_signal_settings
    put "/integrations/bat-signal", IntegrationController, :update_bat_signal
    post "/integrations/bat-signal/trigger", IntegrationController, :trigger_bat_signal

    # Notifications
    get "/notifications/:user_id", NotificationController, :index
    put "/notifications/:user_id", NotificationController, :update_settings
    post "/notifications/send", NotificationController, :send
    post "/notifications/:id/mark-read", NotificationController, :mark_read

    # Analytics
    get "/analytics/dashboard/:user_id", AnalyticsController, :dashboard
    get "/analytics/team/:team_id", AnalyticsController, :team
    get "/analytics/organization", AnalyticsController, :organization

    # Reports
    get "/reports/time-tracking", ReportController, :time_tracking
    get "/reports/payroll", ReportController, :payroll
    get "/reports/compliance", ReportController, :compliance
    post "/reports/custom", ReportController, :custom

    # System Health
    get "/system/health", SystemController, :health
    get "/system/metrics", SystemController, :metrics
  end
end
```

---

## 🔧 **PHOENIX CONTROLLERS**

### **Clock Controller Example**
```elixir
# lib/gotham_time_manager_web/controllers/clock_controller.ex
defmodule GothamTimeManagerWeb.ClockController do
  use GothamTimeManagerWeb, :controller
  alias GothamTimeManager.TimeTracking

  def index(conn, %{"user_id" => user_id}) do
    sessions = TimeTracking.list_clock_sessions(user_id)
    render(conn, "index.json", sessions: sessions)
  end

  def toggle(conn, %{"user_id" => user_id} = params) do
    current_user = conn.assigns.current_user
    
    case TimeTracking.get_current_session(user_id) do
      nil ->
        # Clock in
        attrs = Map.take(params, ["work_type", "billable", "project", "notes", "location", "device"])
        case TimeTracking.clock_in(user_id, attrs) do
          {:ok, session} -> render(conn, "show.json", session: session)
          {:error, changeset} -> render_error(conn, changeset)
        end
      session ->
        # Clock out
        case TimeTracking.clock_out(session.id) do
          {:ok, session} -> render(conn, "show.json", session: session)
          {:error, changeset} -> render_error(conn, changeset)
        end
    end
  end

  def current(conn, %{"user_id" => user_id}) do
    case TimeTracking.get_current_session(user_id) do
      nil -> json(conn, %{session: nil})
      session -> render(conn, "show.json", session: session)
    end
  end

  defp render_error(conn, changeset) do
    conn
    |> put_status(:unprocessable_entity)
    |> render("error.json", changeset: changeset)
  end
end
```

---

## 📊 **JSON VIEWS**

### **Clock Session View**
```elixir
# lib/gotham_time_manager_web/views/clock_view.ex
defmodule GothamTimeManagerWeb.ClockView do
  use GothamTimeManagerWeb, :view

  def render("index.json", %{sessions: sessions}) do
    %{data: render_many(sessions, __MODULE__, "session.json")}
  end

  def render("show.json", %{session: session}) do
    %{data: render_one(session, __MODULE__, "session.json")}
  end

  def render("session.json", %{clock: session}) do
    %{
      id: session.id,
      user_id: session.user_id,
      clock_in: session.clock_in,
      clock_out: session.clock_out,
      work_type: session.work_type,
      billable: session.billable,
      project: session.project,
      notes: session.notes,
      location: session.location,
      device: session.device,
      duration: calculate_duration(session.clock_in, session.clock_out),
      created_at: session.created_at,
      updated_at: session.updated_at
    }
  end

  defp calculate_duration(clock_in, nil) do
    DateTime.diff(DateTime.utc_now(), clock_in, :second)
  end

  defp calculate_duration(clock_in, clock_out) do
    DateTime.diff(clock_out, clock_in, :second)
  end
end
```

---

## 🔐 **AUTHENTICATION PIPELINE**

### **Auth Pipeline**
```elixir
# lib/gotham_time_manager_web/auth/pipeline.ex
defmodule GothamTimeManagerWeb.Auth.Pipeline do
  use Guardian.Plug.Pipeline,
    otp_app: :gotham_time_manager,
    module: GothamTimeManagerWeb.Guardian,
    error_handler: GothamTimeManagerWeb.Auth.ErrorHandler

  plug Guardian.Plug.VerifyHeader, realm: "Bearer"
  plug Guardian.Plug.EnsureAuthenticated
  plug Guardian.Plug.LoadResource
end

# lib/gotham_time_manager_web/guardian.ex
defmodule GothamTimeManagerWeb.Guardian do
  use Guardian, otp_app: :gotham_time_manager

  def subject_for_token(user, _claims) do
    {:ok, user.id}
  end

  def resource_from_claims(claims) do
    user_id = claims["sub"]
    user = GothamTimeManager.Accounts.get_user!(user_id)
    {:ok, user}
  end
end
```

---

## 📈 **REAL-TIME FEATURES**

### **Phoenix Channels**
```elixir
# lib/gotham_time_manager_web/channels/clock_channel.ex
defmodule GothamTimeManagerWeb.ClockChannel do
  use GothamTimeManagerWeb, :channel

  def join("clock:" <> user_id, _payload, socket) do
    if authorized?(socket, user_id) do
      {:ok, socket}
    else
      {:error, %{reason: "unauthorized"}}
    end
  end

  def handle_in("clock_in", payload, socket) do
    # Handle real-time clock in
    broadcast(socket, "clock_in", payload)
    {:noreply, socket}
  end

  def handle_in("clock_out", payload, socket) do
    # Handle real-time clock out
    broadcast(socket, "clock_out", payload)
    {:noreply, socket}
  end

  defp authorized?(socket, user_id) do
    socket.assigns.current_user.id == user_id
  end
end
```

---

## 🚀 **DEPLOYMENT CONFIGURATION**

### **Docker Configuration**
```dockerfile
# Dockerfile
FROM elixir:1.15-alpine AS build

WORKDIR /app
COPY mix.exs mix.lock ./
RUN mix deps.get --only prod

COPY . .
RUN mix compile
RUN mix assets.deploy
RUN mix release

FROM alpine:latest
RUN apk add --no-cache openssl
WORKDIR /app
COPY --from=build /app/_build/prod/rel/gotham_time_manager ./
CMD ["./bin/gotham_time_manager", "start"]
```

### **Environment Configuration**
```elixir
# config/prod.exs
config :gotham_time_manager, GothamTimeManager.Repo,
  url: System.get_env("DATABASE_URL"),
  pool_size: String.to_integer(System.get_env("POOL_SIZE") || "10")

config :gotham_time_manager, GothamTimeManagerWeb.Endpoint,
  url: [host: System.get_env("PHX_HOST"), port: 443, scheme: "https"],
  http: [port: String.to_integer(System.get_env("PORT") || "4000")],
  secret_key_base: System.get_env("SECRET_KEY_BASE")
```

---

## 📊 **PERFORMANCE OPTIMIZATIONS**

### **Database Optimizations**
```elixir
# lib/gotham_time_manager/time_tracking.ex
def list_working_times_optimized(user_id, start_date, end_date) do
  from(w in WorkingTime,
    where: w.user_id == ^user_id,
    where: w.start_time >= ^start_date and w.end_time <= ^end_date,
    preload: [:user],
    order_by: [desc: w.start_time]
  )
  |> Repo.all()
end

# Use database-level aggregations
def get_working_hours_summary(user_id, start_date, end_date) do
  from(w in WorkingTime,
    where: w.user_id == ^user_id,
    where: w.start_time >= ^start_date and w.end_time <= ^end_date,
    select: %{
      total_hours: sum(fragment("EXTRACT(EPOCH FROM (? - ?)) / 3600", w.end_time, w.start_time)),
      regular_hours: sum(case(w.work_type, "regular", fragment("EXTRACT(EPOCH FROM (? - ?)) / 3600", w.end_time, w.start_time), 0)),
      night_shift_hours: sum(case(w.work_type, "night_shift", fragment("EXTRACT(EPOCH FROM (? - ?)) / 3600", w.end_time, w.start_time), 0))
    }
  )
  |> Repo.one()
end
```

### **Caching Strategy**
```elixir
# lib/gotham_time_manager/cache.ex
defmodule GothamTimeManager.Cache do
  use GenServer

  def start_link(_opts) do
    GenServer.start_link(__MODULE__, %{}, name: __MODULE__)
  end

  def get(key) do
    GenServer.call(__MODULE__, {:get, key})
  end

  def put(key, value, ttl \\ 300) do
    GenServer.call(__MODULE__, {:put, key, value, ttl})
  end

  def handle_call({:get, key}, _from, state) do
    case Map.get(state, key) do
      {value, expiry} when expiry > System.system_time(:second) ->
        {:reply, value, state}
      _ ->
        {:reply, nil, state}
    end
  end

  def handle_call({:put, key, value, ttl}, _from, state) do
    expiry = System.system_time(:second) + ttl
    new_state = Map.put(state, key, {value, expiry})
    {:reply, :ok, new_state}
  end
end
```

---

## 🔧 **TESTING STRATEGY**

### **Unit Tests**
```elixir
# test/gotham_time_manager/time_tracking_test.exs
defmodule GothamTimeManager.TimeTrackingTest do
  use GothamTimeManager.DataCase
  alias GothamTimeManager.TimeTracking

  describe "clock_in/2" do
    test "creates a new clock session" do
      user = user_fixture()
      attrs = %{work_type: "regular", billable: true}

      assert {:ok, session} = TimeTracking.clock_in(user.id, attrs)
      assert session.user_id == user.id
      assert session.work_type == "regular"
      assert session.billable == true
    end
  end
end
```

### **Integration Tests**
```elixir
# test/gotham_time_manager_web/controllers/clock_controller_test.exs
defmodule GothamTimeManagerWeb.ClockControllerTest do
  use GothamTimeManagerWeb.ConnCase

  setup %{conn: conn} do
    user = user_fixture()
    conn = put_req_header(conn, "accept", "application/json")
    {:ok, conn: conn, user: user}
  end

  test "clocks in user", %{conn: conn, user: user} do
    conn = post(conn, Routes.clock_path(conn, :toggle, user.id), %{
      work_type: "regular",
      billable: true
    })

    assert %{"data" => data} = json_response(conn, 200)
    assert data["user_id"] == user.id
    assert data["work_type"] == "regular"
  end
end
```

---

This Elixir/Phoenix implementation provides a robust, scalable backend for the Gotham Time Manager application with PostgreSQL as the database, following Elixir best practices and Phoenix conventions.
