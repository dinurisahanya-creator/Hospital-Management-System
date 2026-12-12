--
-- PostgreSQL database dump
--

\restrict dk08sK3ewuQnyalBl0k7LZXupBx9oSid0eMR8PMhxDFQzwkRC4Ejh8nBkS2fpzz

-- Dumped from database version 16.15
-- Dumped by pg_dump version 16.15

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: admissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admissions (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    doctor_id integer,
    department_id integer,
    ward character varying(50),
    bed_no character varying(20),
    reason text,
    admit_date timestamp with time zone DEFAULT now() NOT NULL,
    discharge_date timestamp with time zone,
    daily_charge numeric(10,2) DEFAULT 0 NOT NULL,
    status character varying(15) DEFAULT 'Admitted'::character varying NOT NULL,
    CONSTRAINT admissions_status_check CHECK (((status)::text = ANY ((ARRAY['Admitted'::character varying, 'Discharged'::character varying])::text[])))
);


ALTER TABLE public.admissions OWNER TO postgres;

--
-- Name: admissions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.admissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.admissions_id_seq OWNER TO postgres;

--
-- Name: admissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.admissions_id_seq OWNED BY public.admissions.id;


--
-- Name: appointments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.appointments (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    doctor_id integer NOT NULL,
    appointment_date date NOT NULL,
    appointment_time time without time zone NOT NULL,
    status character varying(15) DEFAULT 'Scheduled'::character varying NOT NULL,
    reason text,
    created_by integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT appointments_status_check CHECK (((status)::text = ANY ((ARRAY['Scheduled'::character varying, 'Completed'::character varying, 'Cancelled'::character varying, 'No-Show'::character varying])::text[])))
);


ALTER TABLE public.appointments OWNER TO postgres;

--
-- Name: appointments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.appointments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.appointments_id_seq OWNER TO postgres;

--
-- Name: appointments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.appointments_id_seq OWNED BY public.appointments.id;


--
-- Name: attendance; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.attendance (
    id integer NOT NULL,
    employee_id integer NOT NULL,
    attendance_date date NOT NULL,
    check_in time without time zone,
    check_out time without time zone,
    status character varying(10) DEFAULT 'Present'::character varying NOT NULL,
    CONSTRAINT attendance_status_check CHECK (((status)::text = ANY ((ARRAY['Present'::character varying, 'Absent'::character varying, 'Late'::character varying, 'Half Day'::character varying])::text[])))
);


ALTER TABLE public.attendance OWNER TO postgres;

--
-- Name: attendance_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.attendance_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.attendance_id_seq OWNER TO postgres;

--
-- Name: attendance_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.attendance_id_seq OWNED BY public.attendance.id;


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audit_logs (
    id bigint NOT NULL,
    user_id integer,
    action character varying(50) NOT NULL,
    entity character varying(200),
    entity_id integer,
    details jsonb,
    ip_address character varying(45),
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.audit_logs OWNER TO postgres;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.audit_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.audit_logs_id_seq OWNER TO postgres;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: bill_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bill_items (
    id integer NOT NULL,
    bill_id integer NOT NULL,
    item_type character varying(15) NOT NULL,
    description character varying(200) NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    unit_price numeric(10,2) NOT NULL,
    amount numeric(12,2) NOT NULL,
    reference_id integer,
    CONSTRAINT bill_items_item_type_check CHECK (((item_type)::text = ANY ((ARRAY['Consultation'::character varying, 'Laboratory'::character varying, 'Pharmacy'::character varying, 'Admission'::character varying])::text[])))
);


ALTER TABLE public.bill_items OWNER TO postgres;

--
-- Name: bill_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bill_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bill_items_id_seq OWNER TO postgres;

--
-- Name: bill_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bill_items_id_seq OWNED BY public.bill_items.id;


--
-- Name: bills; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bills (
    id integer NOT NULL,
    bill_no character varying(20) NOT NULL,
    patient_id integer NOT NULL,
    appointment_id integer,
    admission_id integer,
    total_amount numeric(12,2) DEFAULT 0 NOT NULL,
    paid_amount numeric(12,2) DEFAULT 0 NOT NULL,
    status character varying(10) DEFAULT 'Pending'::character varying NOT NULL,
    created_by integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT bills_status_check CHECK (((status)::text = ANY ((ARRAY['Pending'::character varying, 'Partial'::character varying, 'Paid'::character varying])::text[])))
);


ALTER TABLE public.bills OWNER TO postgres;

--
-- Name: bills_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bills_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bills_id_seq OWNER TO postgres;

--
-- Name: bills_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bills_id_seq OWNED BY public.bills.id;


--
-- Name: departments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.departments (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    description text
);


ALTER TABLE public.departments OWNER TO postgres;

--
-- Name: departments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.departments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.departments_id_seq OWNER TO postgres;

--
-- Name: departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.departments_id_seq OWNED BY public.departments.id;


--
-- Name: doctor_schedules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.doctor_schedules (
    id integer NOT NULL,
    doctor_id integer NOT NULL,
    day_of_week smallint NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    slot_minutes smallint DEFAULT 15 NOT NULL,
    CONSTRAINT doctor_schedules_check CHECK ((end_time > start_time)),
    CONSTRAINT doctor_schedules_day_of_week_check CHECK (((day_of_week >= 0) AND (day_of_week <= 6)))
);


ALTER TABLE public.doctor_schedules OWNER TO postgres;

--
-- Name: doctor_schedules_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.doctor_schedules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.doctor_schedules_id_seq OWNER TO postgres;

--
-- Name: doctor_schedules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.doctor_schedules_id_seq OWNED BY public.doctor_schedules.id;


--
-- Name: doctors; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.doctors (
    id integer NOT NULL,
    user_id integer,
    full_name character varying(100) NOT NULL,
    specialization character varying(100),
    license_no character varying(50),
    department_id integer,
    phone character varying(20),
    email character varying(100),
    consultation_fee numeric(10,2) DEFAULT 0 NOT NULL,
    status character varying(15) DEFAULT 'Active'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT doctors_status_check CHECK (((status)::text = ANY ((ARRAY['Active'::character varying, 'Inactive'::character varying])::text[])))
);


ALTER TABLE public.doctors OWNER TO postgres;

--
-- Name: doctors_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.doctors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.doctors_id_seq OWNER TO postgres;

--
-- Name: doctors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.doctors_id_seq OWNED BY public.doctors.id;


--
-- Name: employees; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employees (
    id integer NOT NULL,
    user_id integer,
    employee_no character varying(20) NOT NULL,
    full_name character varying(100) NOT NULL,
    nic character varying(20),
    phone character varying(20),
    email character varying(100),
    address text,
    department_id integer,
    designation character varying(80),
    hire_date date,
    status character varying(15) DEFAULT 'Active'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT employees_status_check CHECK (((status)::text = ANY ((ARRAY['Active'::character varying, 'Inactive'::character varying, 'On Leave'::character varying])::text[])))
);


ALTER TABLE public.employees OWNER TO postgres;

--
-- Name: employees_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employees_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employees_id_seq OWNER TO postgres;

--
-- Name: employees_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employees_id_seq OWNED BY public.employees.id;


--
-- Name: lab_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lab_requests (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    doctor_id integer NOT NULL,
    test_id integer NOT NULL,
    medical_record_id integer,
    status character varying(20) DEFAULT 'Requested'::character varying NOT NULL,
    requested_at timestamp with time zone DEFAULT now() NOT NULL,
    sample_collected_at timestamp with time zone,
    result text,
    result_entered_by integer,
    result_date timestamp with time zone,
    CONSTRAINT lab_requests_status_check CHECK (((status)::text = ANY ((ARRAY['Requested'::character varying, 'Sample Collected'::character varying, 'Completed'::character varying])::text[])))
);


ALTER TABLE public.lab_requests OWNER TO postgres;

--
-- Name: lab_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.lab_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.lab_requests_id_seq OWNER TO postgres;

--
-- Name: lab_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.lab_requests_id_seq OWNED BY public.lab_requests.id;


--
-- Name: lab_tests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lab_tests (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    price numeric(10,2) DEFAULT 0 NOT NULL
);


ALTER TABLE public.lab_tests OWNER TO postgres;

--
-- Name: lab_tests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.lab_tests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.lab_tests_id_seq OWNER TO postgres;

--
-- Name: lab_tests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.lab_tests_id_seq OWNED BY public.lab_tests.id;


--
-- Name: leave_records; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leave_records (
    id integer NOT NULL,
    employee_id integer NOT NULL,
    leave_type character varying(30) NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    reason text,
    status character varying(10) DEFAULT 'Pending'::character varying NOT NULL,
    approved_by integer,
    CONSTRAINT leave_records_check CHECK ((end_date >= start_date)),
    CONSTRAINT leave_records_status_check CHECK (((status)::text = ANY ((ARRAY['Pending'::character varying, 'Approved'::character varying, 'Rejected'::character varying])::text[])))
);


ALTER TABLE public.leave_records OWNER TO postgres;

--
-- Name: leave_records_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.leave_records_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leave_records_id_seq OWNER TO postgres;

--
-- Name: leave_records_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.leave_records_id_seq OWNED BY public.leave_records.id;


--
-- Name: medical_records; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.medical_records (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    doctor_id integer NOT NULL,
    appointment_id integer,
    admission_id integer,
    diagnosis text,
    treatment text,
    notes text,
    visit_date timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.medical_records OWNER TO postgres;

--
-- Name: medical_records_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.medical_records_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.medical_records_id_seq OWNER TO postgres;

--
-- Name: medical_records_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.medical_records_id_seq OWNED BY public.medical_records.id;


--
-- Name: medicines; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.medicines (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    generic_name character varying(100),
    category character varying(50),
    batch_no character varying(50),
    supplier character varying(100),
    unit_price numeric(10,2) DEFAULT 0 NOT NULL,
    stock_quantity integer DEFAULT 0 NOT NULL,
    reorder_level integer DEFAULT 10 NOT NULL,
    expiry_date date,
    CONSTRAINT medicines_stock_quantity_check CHECK ((stock_quantity >= 0))
);


ALTER TABLE public.medicines OWNER TO postgres;

--
-- Name: medicines_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.medicines_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.medicines_id_seq OWNER TO postgres;

--
-- Name: medicines_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.medicines_id_seq OWNED BY public.medicines.id;


--
-- Name: patient_documents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.patient_documents (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    file_name character varying(255) NOT NULL,
    file_path character varying(500) NOT NULL,
    doc_type character varying(50),
    uploaded_by integer,
    uploaded_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.patient_documents OWNER TO postgres;

--
-- Name: patient_documents_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.patient_documents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.patient_documents_id_seq OWNER TO postgres;

--
-- Name: patient_documents_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.patient_documents_id_seq OWNED BY public.patient_documents.id;


--
-- Name: patient_messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.patient_messages (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    subject character varying(150) NOT NULL,
    message text NOT NULL,
    status character varying(10) DEFAULT 'New'::character varying NOT NULL,
    reply text,
    replied_by integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    replied_at timestamp with time zone,
    CONSTRAINT patient_messages_status_check CHECK (((status)::text = ANY ((ARRAY['New'::character varying, 'Replied'::character varying, 'Closed'::character varying])::text[])))
);


ALTER TABLE public.patient_messages OWNER TO postgres;

--
-- Name: patient_messages_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.patient_messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.patient_messages_id_seq OWNER TO postgres;

--
-- Name: patient_messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.patient_messages_id_seq OWNED BY public.patient_messages.id;


--
-- Name: patients; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.patients (
    id integer NOT NULL,
    patient_no character varying(20) NOT NULL,
    full_name character varying(100) NOT NULL,
    date_of_birth date NOT NULL,
    gender character varying(10),
    nic character varying(20),
    phone character varying(20),
    email character varying(100),
    address text,
    blood_group character varying(5),
    emergency_contact_name character varying(100),
    emergency_contact_phone character varying(20),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    user_id integer,
    CONSTRAINT patients_gender_check CHECK (((gender)::text = ANY ((ARRAY['Male'::character varying, 'Female'::character varying, 'Other'::character varying])::text[])))
);


ALTER TABLE public.patients OWNER TO postgres;

--
-- Name: patients_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.patients_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.patients_id_seq OWNER TO postgres;

--
-- Name: patients_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.patients_id_seq OWNED BY public.patients.id;


--
-- Name: payments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payments (
    id integer NOT NULL,
    receipt_no character varying(20) NOT NULL,
    bill_id integer NOT NULL,
    amount numeric(12,2) NOT NULL,
    method character varying(10) NOT NULL,
    received_by integer,
    paid_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT payments_amount_check CHECK ((amount > (0)::numeric)),
    CONSTRAINT payments_method_check CHECK (((method)::text = ANY ((ARRAY['Cash'::character varying, 'Card'::character varying, 'Online'::character varying, 'Insurance'::character varying])::text[])))
);


ALTER TABLE public.payments OWNER TO postgres;

--
-- Name: payments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.payments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.payments_id_seq OWNER TO postgres;

--
-- Name: payments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.payments_id_seq OWNED BY public.payments.id;


--
-- Name: prescription_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.prescription_items (
    id integer NOT NULL,
    prescription_id integer NOT NULL,
    medicine_id integer NOT NULL,
    dosage character varying(50),
    frequency character varying(50),
    duration_days integer,
    quantity integer NOT NULL,
    CONSTRAINT prescription_items_quantity_check CHECK ((quantity > 0))
);


ALTER TABLE public.prescription_items OWNER TO postgres;

--
-- Name: prescription_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.prescription_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.prescription_items_id_seq OWNER TO postgres;

--
-- Name: prescription_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.prescription_items_id_seq OWNED BY public.prescription_items.id;


--
-- Name: prescriptions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.prescriptions (
    id integer NOT NULL,
    medical_record_id integer NOT NULL,
    status character varying(15) DEFAULT 'Pending'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    dispensed_by integer,
    dispensed_at timestamp with time zone,
    CONSTRAINT prescriptions_status_check CHECK (((status)::text = ANY ((ARRAY['Pending'::character varying, 'Dispensed'::character varying, 'Cancelled'::character varying])::text[])))
);


ALTER TABLE public.prescriptions OWNER TO postgres;

--
-- Name: prescriptions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.prescriptions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.prescriptions_id_seq OWNER TO postgres;

--
-- Name: prescriptions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.prescriptions_id_seq OWNED BY public.prescriptions.id;


--
-- Name: roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.roles (
    id integer NOT NULL,
    name character varying(30) NOT NULL
);


ALTER TABLE public.roles OWNER TO postgres;

--
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.roles_id_seq OWNER TO postgres;

--
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- Name: stock_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.stock_transactions (
    id integer NOT NULL,
    medicine_id integer NOT NULL,
    type character varying(10) NOT NULL,
    quantity integer NOT NULL,
    reference character varying(100),
    created_by integer,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT stock_transactions_type_check CHECK (((type)::text = ANY ((ARRAY['IN'::character varying, 'OUT'::character varying, 'ADJUST'::character varying])::text[])))
);


ALTER TABLE public.stock_transactions OWNER TO postgres;

--
-- Name: stock_transactions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.stock_transactions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.stock_transactions_id_seq OWNER TO postgres;

--
-- Name: stock_transactions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.stock_transactions_id_seq OWNED BY public.stock_transactions.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying(50) NOT NULL,
    password_hash character varying(255) NOT NULL,
    email character varying(100),
    role_id integer NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    last_login timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: admissions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admissions ALTER COLUMN id SET DEFAULT nextval('public.admissions_id_seq'::regclass);


--
-- Name: appointments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appointments ALTER COLUMN id SET DEFAULT nextval('public.appointments_id_seq'::regclass);


--
-- Name: attendance id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance ALTER COLUMN id SET DEFAULT nextval('public.attendance_id_seq'::regclass);


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Name: bill_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bill_items ALTER COLUMN id SET DEFAULT nextval('public.bill_items_id_seq'::regclass);


--
-- Name: bills id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bills ALTER COLUMN id SET DEFAULT nextval('public.bills_id_seq'::regclass);


--
-- Name: departments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments ALTER COLUMN id SET DEFAULT nextval('public.departments_id_seq'::regclass);


--
-- Name: doctor_schedules id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctor_schedules ALTER COLUMN id SET DEFAULT nextval('public.doctor_schedules_id_seq'::regclass);


--
-- Name: doctors id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors ALTER COLUMN id SET DEFAULT nextval('public.doctors_id_seq'::regclass);


--
-- Name: employees id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees ALTER COLUMN id SET DEFAULT nextval('public.employees_id_seq'::regclass);


--
-- Name: lab_requests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_requests ALTER COLUMN id SET DEFAULT nextval('public.lab_requests_id_seq'::regclass);


--
-- Name: lab_tests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_tests ALTER COLUMN id SET DEFAULT nextval('public.lab_tests_id_seq'::regclass);


--
-- Name: leave_records id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_records ALTER COLUMN id SET DEFAULT nextval('public.leave_records_id_seq'::regclass);


--
-- Name: medical_records id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_records ALTER COLUMN id SET DEFAULT nextval('public.medical_records_id_seq'::regclass);


--
-- Name: medicines id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medicines ALTER COLUMN id SET DEFAULT nextval('public.medicines_id_seq'::regclass);


--
-- Name: patient_documents id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient_documents ALTER COLUMN id SET DEFAULT nextval('public.patient_documents_id_seq'::regclass);


--
-- Name: patient_messages id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient_messages ALTER COLUMN id SET DEFAULT nextval('public.patient_messages_id_seq'::regclass);


--
-- Name: patients id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patients ALTER COLUMN id SET DEFAULT nextval('public.patients_id_seq'::regclass);


--
-- Name: payments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments ALTER COLUMN id SET DEFAULT nextval('public.payments_id_seq'::regclass);


--
-- Name: prescription_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescription_items ALTER COLUMN id SET DEFAULT nextval('public.prescription_items_id_seq'::regclass);


--
-- Name: prescriptions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions ALTER COLUMN id SET DEFAULT nextval('public.prescriptions_id_seq'::regclass);


--
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- Name: stock_transactions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_transactions ALTER COLUMN id SET DEFAULT nextval('public.stock_transactions_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: admissions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.admissions (id, patient_id, doctor_id, department_id, ward, bed_no, reason, admit_date, discharge_date, daily_charge, status) FROM stdin;
1	1	2	2	2	12	aqdfg	2026-12-03 11:30:57.296726+05:30	2026-12-07 16:58:54.564379+05:30	2000.00	Discharged
2	5	4	9	5	3	\N	2026-12-07 17:01:11.523933+05:30	2026-12-07 17:01:18.38232+05:30	3500.00	Discharged
\.


--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.appointments (id, patient_id, doctor_id, appointment_date, appointment_time, status, reason, created_by, created_at) FROM stdin;
1	1	1	2026-12-03	11:30:00	Completed	asdfb	1	2026-12-03 11:29:51.113381+05:30
2	2	3	2026-12-04	11:15:00	Scheduled	tfyghuijkl	3	2026-12-04 10:47:10.849122+05:30
3	3	1	2026-12-07	09:30:00	Scheduled	\N	5	2026-12-07 09:06:25.858699+05:30
4	5	2	2026-12-07	17:30:00	Completed	\N	6	2026-12-07 16:53:43.825462+05:30
\.


--
-- Data for Name: attendance; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.attendance (id, employee_id, attendance_date, check_in, check_out, status) FROM stdin;
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audit_logs (id, user_id, action, entity, entity_id, details, ip_address, created_at) FROM stdin;
1	1	LOGIN	users	1	\N	::1	2026-12-02 09:36:51.811935+05:30
2	1	POST	/api/patients	\N	{"fields": ["full_name", "date_of_birth", "gender", "nic", "phone", "email", "address", "blood_group", "emergency_contact_name", "emergency_contact_phone"], "status": 201}	::1	2026-12-02 09:39:00.560081+05:30
3	1	LOGIN	users	1	\N	::1	2026-12-03 11:20:19.329934+05:30
4	1	LOGOUT	users	1	\N	::1	2026-12-03 11:25:54.823301+05:30
5	1	LOGIN	users	1	\N	::1	2026-12-03 11:25:56.464855+05:30
6	1	POST	/api/appointments	\N	{"fields": ["patient_id", "doctor_id", "appointment_date", "appointment_time", "reason"], "status": 201}	::1	2026-12-03 11:29:51.13914+05:30
7	1	POST	/api/admissions	\N	{"fields": ["patient_id", "doctor_id", "department_id", "ward", "bed_no", "reason", "daily_charge"], "status": 201}	::1	2026-12-03 11:30:57.309755+05:30
8	1	POST	/api/doctors	\N	{"fields": ["full_name", "specialization", "license_no", "department_id", "phone", "email", "consultation_fee", "status", "username", "password"], "status": 201}	::1	2026-12-03 11:31:56.691031+05:30
9	1	POST	/api/departments	\N	{"fields": ["name"], "status": 201}	::1	2026-12-03 11:32:28.222813+05:30
10	1	POST	/api/medical-records	\N	{"fields": ["patient_id", "doctor_id", "appointment_id", "diagnosis", "treatment", "notes", "items"], "status": 201}	::1	2026-12-03 11:33:17.071066+05:30
11	1	POST	/api/lab/requests	\N	{"fields": ["patient_id", "test_id", "doctor_id"], "status": 201}	::1	2026-12-03 11:34:10.813202+05:30
12	1	LOGOUT	users	1	\N	::1	2026-12-03 11:53:25.561849+05:30
13	1	LOGIN	users	1	\N	::1	2026-12-03 17:39:09.14451+05:30
14	1	LOGOUT	users	1	\N	::1	2026-12-03 17:58:00.128961+05:30
15	\N	LOGIN_FAILED	\N	\N	{"username": "dinuriwickramarathna@gmail.com"}	::1	2026-12-03 17:58:14.905593+05:30
16	1	LOGIN	users	1	\N	::1	2026-12-03 17:58:22.636143+05:30
17	1	LOGOUT	users	1	\N	::1	2026-12-03 18:02:27.977006+05:30
18	1	LOGIN	users	1	\N	::1	2026-12-04 10:43:41.000225+05:30
19	1	LOGOUT	users	1	\N	::1	2026-12-04 10:43:46.10695+05:30
20	3	LOGIN	users	3	\N	::1	2026-12-04 10:46:35.304458+05:30
21	3	POST	/api/portal/appointments	\N	{"fields": ["doctor_id", "appointment_date", "appointment_time", "reason"], "status": 201}	::1	2026-12-04 10:47:10.858727+05:30
22	3	POST	/api/portal/messages	\N	{"fields": ["subject", "message"], "status": 201}	::1	2026-12-04 10:47:46.411952+05:30
23	3	LOGOUT	users	3	\N	::1	2026-12-04 10:48:49.225316+05:30
24	1	LOGIN	users	1	\N	::1	2026-12-04 10:48:57.307363+05:30
25	1	LOGIN	users	1	\N	::1	2026-12-07 09:04:36.097037+05:30
26	1	LOGOUT	users	1	\N	::1	2026-12-07 09:04:40.473628+05:30
27	5	LOGIN	users	5	\N	::1	2026-12-07 09:05:53.082745+05:30
28	5	POST	/api/portal/appointments	\N	{"fields": ["doctor_id", "appointment_date", "appointment_time", "reason"], "status": 201}	::1	2026-12-07 09:06:25.867618+05:30
29	5	POST	/api/portal/messages	\N	{"fields": ["subject", "message"], "status": 201}	::1	2026-12-07 09:08:54.433895+05:30
30	5	LOGOUT	users	5	\N	::1	2026-12-07 09:09:48.772553+05:30
31	1	LOGIN	users	1	\N	::1	2026-12-07 09:09:57.477948+05:30
32	1	POST	/api/pharmacy/medicines	\N	{"fields": ["name", "generic_name", "category", "batch_no", "supplier", "unit_price", "stock_quantity", "reorder_level", "expiry_date"], "status": 201}	::1	2026-12-07 09:42:58.511529+05:30
33	1	POST	/api/billing/generate	\N	{"fields": ["patient_id", "appointment_id"], "status": 201}	::1	2026-12-07 09:44:57.281577+05:30
34	1	POST	/api/payments	\N	{"fields": ["bill_id", "amount", "method"], "status": 201}	::1	2026-12-07 09:46:24.662637+05:30
35	1	LOGIN	users	1	\N	::1	2026-12-07 16:46:48.403213+05:30
36	1	POST	/api/billing/generate	\N	{"fields": ["patient_id", "appointment_id"], "status": 201}	::1	2026-12-07 16:47:24.187821+05:30
37	1	POST	/api/payments	\N	{"fields": ["bill_id", "amount", "method"], "status": 201}	::1	2026-12-07 16:47:57.71309+05:30
38	1	POST	/api/patients	\N	{"fields": ["full_name", "date_of_birth", "gender", "nic", "phone", "email", "address", "blood_group", "emergency_contact_name", "emergency_contact_phone"], "status": 201}	::1	2026-12-07 16:50:09.950591+05:30
39	1	LOGOUT	users	1	\N	::1	2026-12-07 16:50:32.426003+05:30
40	5	LOGIN	users	5	\N	::1	2026-12-07 16:50:41.721021+05:30
41	5	LOGOUT	users	5	\N	::1	2026-12-07 16:51:46.261743+05:30
42	6	LOGIN	users	6	\N	::1	2026-12-07 16:53:10.738392+05:30
43	6	POST	/api/portal/appointments	\N	{"fields": ["doctor_id", "appointment_date", "appointment_time", "reason"], "status": 201}	::1	2026-12-07 16:53:43.834134+05:30
44	6	LOGOUT	users	6	\N	::1	2026-12-07 16:53:46.712121+05:30
45	1	LOGIN	users	1	\N	::1	2026-12-07 16:53:55.837939+05:30
46	1	PUT	/api/doctors/4	\N	{"fields": ["full_name", "specialization", "license_no", "department_id", "phone", "email", "consultation_fee", "status", "id", "user_id", "created_at", "department_name"], "status": 200}	::1	2026-12-07 16:55:56.371097+05:30
47	1	PUT	/api/admissions/1/discharge	\N	{"fields": [], "status": 200}	::1	2026-12-07 16:58:54.573722+05:30
48	1	POST	/api/admissions	\N	{"fields": ["patient_id", "doctor_id", "department_id", "ward", "bed_no", "reason", "daily_charge"], "status": 201}	::1	2026-12-07 17:01:11.536207+05:30
49	1	PUT	/api/admissions/2/discharge	\N	{"fields": [], "status": 200}	::1	2026-12-07 17:01:18.389952+05:30
50	1	POST	/api/billing/generate	\N	{"fields": ["patient_id", "admission_id"], "status": 201}	::1	2026-12-07 17:02:04.867886+05:30
51	1	POST	/api/payments	\N	{"fields": ["bill_id", "amount", "method"], "status": 201}	::1	2026-12-07 17:02:50.633109+05:30
52	1	POST	/api/pharmacy/medicines	\N	{"fields": ["name", "generic_name", "category", "batch_no", "supplier", "unit_price", "stock_quantity", "reorder_level", "expiry_date"], "status": 201}	::1	2026-12-07 17:08:17.84515+05:30
53	1	POST	/api/pharmacy/medicines/2/stock	\N	{"fields": ["type", "quantity", "reference"], "status": 200}	::1	2026-12-07 17:08:45.867536+05:30
54	1	POST	/api/medical-records	\N	{"fields": ["patient_id", "doctor_id", "appointment_id", "diagnosis", "treatment", "notes", "items"], "status": 201}	::1	2026-12-07 17:11:24.738256+05:30
55	1	PUT	/api/pharmacy/prescriptions/1/dispense	\N	{"fields": [], "status": 200}	::1	2026-12-07 17:11:52.885785+05:30
56	1	POST	/api/medical-records	\N	{"fields": ["patient_id", "doctor_id", "diagnosis", "treatment", "notes", "items"], "status": 201}	::1	2026-12-07 17:13:09.405871+05:30
57	1	PUT	/api/pharmacy/prescriptions/2/cancel	\N	{"fields": [], "status": 200}	::1	2026-12-07 17:14:02.86694+05:30
58	1	POST	/api/medical-records	\N	{"fields": ["patient_id", "doctor_id", "diagnosis", "treatment", "notes", "items"], "status": 201}	::1	2026-12-07 17:14:53.055756+05:30
59	1	PUT	/api/pharmacy/prescriptions/3/dispense	\N	{"fields": [], "status": 200}	::1	2026-12-07 17:15:00.503679+05:30
60	1	POST	/api/medical-records	\N	{"fields": ["patient_id", "doctor_id", "diagnosis", "treatment", "notes", "items"], "status": 201}	::1	2026-12-07 17:17:22.758113+05:30
61	1	PUT	/api/pharmacy/prescriptions/4/dispense	\N	{"fields": [], "status": 200}	::1	2026-12-07 17:18:01.268788+05:30
62	1	POST	/api/billing/generate	\N	{"fields": ["patient_id", "admission_id"], "status": 201}	::1	2026-12-07 17:18:25.02105+05:30
63	1	PUT	/api/messages/2/reply	\N	{"fields": ["reply"], "status": 200}	::1	2026-12-07 17:20:29.606313+05:30
64	1	LOGOUT	users	1	\N	::1	2026-12-07 17:20:54.281694+05:30
65	5	LOGIN	users	5	\N	::1	2026-12-07 17:21:02.885868+05:30
66	5	LOGOUT	users	5	\N	::1	2026-12-07 17:21:40.557477+05:30
67	1	LOGIN	users	1	\N	::1	2026-12-07 17:21:52.424589+05:30
68	1	POST	/api/billing/generate	\N	{"fields": ["patient_id", "admission_id"], "status": 201}	::1	2026-12-07 17:23:03.41017+05:30
69	1	PUT	/api/lab/requests/1/collect	\N	{"fields": [], "status": 200}	::1	2026-12-07 17:23:37.949417+05:30
70	1	PUT	/api/lab/requests/1/result	\N	{"fields": ["result"], "status": 200}	::1	2026-12-07 17:23:51.666187+05:30
71	1	POST	/api/billing/generate	\N	{"fields": ["patient_id", "admission_id"], "status": 201}	::1	2026-12-07 17:24:12.453609+05:30
72	1	POST	/api/payments	\N	{"fields": ["bill_id", "amount", "method"], "status": 201}	::1	2026-12-07 17:24:24.044289+05:30
\.


--
-- Data for Name: bill_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bill_items (id, bill_id, item_type, description, quantity, unit_price, amount, reference_id) FROM stdin;
1	1	Consultation	Consultation - Dr. Dr. Nimal Perera	1	2000.00	2000.00	1
2	2	Consultation	Consultation - Dr. Dr. Nimal Perera	1	2000.00	2000.00	3
3	3	Admission	Admission charges (1 day)	1	3500.00	3500.00	2
4	4	Pharmacy	bgvf	10	1234.00	12340.00	1
5	4	Pharmacy	fghj	344	2345.00	806680.00	3
6	4	Pharmacy	bgvf	2	1234.00	2468.00	4
7	5	Admission	Admission charges (5 days)	5	2000.00	10000.00	1
8	6	Laboratory	Urine Full Report	1	600.00	600.00	1
\.


--
-- Data for Name: bills; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bills (id, bill_no, patient_id, appointment_id, admission_id, total_amount, paid_amount, status, created_by, created_at) FROM stdin;
1	INV000001	1	1	\N	2000.00	2000.00	Paid	1	2026-12-07 09:44:57.193989+05:30
2	INV000002	3	3	\N	2000.00	2000.00	Paid	1	2026-12-07 16:47:24.135412+05:30
3	INV000003	5	\N	2	3500.00	3000.00	Partial	1	2026-12-07 17:02:04.819565+05:30
4	INV000004	5	\N	2	821488.00	0.00	Pending	1	2026-12-07 17:18:24.965716+05:30
5	INV000005	1	\N	1	10000.00	0.00	Pending	1	2026-12-07 17:23:03.338713+05:30
6	INV000006	1	\N	1	600.00	600.00	Paid	1	2026-12-07 17:24:12.409692+05:30
\.


--
-- Data for Name: departments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.departments (id, name, description) FROM stdin;
1	General Medicine	\N
2	Pediatrics	\N
3	Surgery	\N
4	Cardiology	\N
5	Orthopedics	\N
6	Laboratory	\N
7	Pharmacy	\N
8	Administration	\N
9	abc	\N
\.


--
-- Data for Name: doctor_schedules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.doctor_schedules (id, doctor_id, day_of_week, start_time, end_time, slot_minutes) FROM stdin;
1	1	1	09:00:00	13:00:00	15
2	3	1	09:00:00	13:00:00	15
3	1	2	09:00:00	13:00:00	15
4	3	2	09:00:00	13:00:00	15
5	1	3	09:00:00	13:00:00	15
6	3	3	09:00:00	13:00:00	15
7	1	4	09:00:00	13:00:00	15
8	3	4	09:00:00	13:00:00	15
9	1	5	09:00:00	13:00:00	15
10	3	5	09:00:00	13:00:00	15
11	2	1	14:00:00	18:00:00	15
12	2	2	14:00:00	18:00:00	15
13	2	3	14:00:00	18:00:00	15
14	2	4	14:00:00	18:00:00	15
15	2	5	14:00:00	18:00:00	15
\.


--
-- Data for Name: doctors; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.doctors (id, user_id, full_name, specialization, license_no, department_id, phone, email, consultation_fee, status, created_at) FROM stdin;
1	\N	Dr. Nimal Perera	General Physician	SLMC-10001	1	0771234567	perera@hms.local	2000.00	Active	2026-12-03 11:28:38.008631+05:30
2	\N	Dr. Samantha Fernando	Pediatrician	SLMC-10002	2	0772345678	fernando@hms.local	2500.00	Active	2026-12-03 11:28:38.008631+05:30
3	\N	Dr. Kasun Jayasinghe	Cardiologist	SLMC-10003	4	0773456789	jayasinghe@hms.local	3500.00	Active	2026-12-03 11:28:38.008631+05:30
4	2	Duleeka Kaveesh	sdf	12345	8	0771234567	u@gmail.com	4000.00	Active	2026-12-03 11:31:56.540086+05:30
\.


--
-- Data for Name: employees; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employees (id, user_id, employee_no, full_name, nic, phone, email, address, department_id, designation, hire_date, status, created_at) FROM stdin;
\.


--
-- Data for Name: lab_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lab_requests (id, patient_id, doctor_id, test_id, medical_record_id, status, requested_at, sample_collected_at, result, result_entered_by, result_date) FROM stdin;
1	1	2	4	\N	Completed	2026-12-03 11:34:10.784254+05:30	2026-12-07 17:23:37.93504+05:30	hjnjn k gkj gw n be  e kt	1	2026-12-07 17:23:51.650733+05:30
\.


--
-- Data for Name: lab_tests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lab_tests (id, name, description, price) FROM stdin;
1	Full Blood Count	\N	1500.00
2	Blood Sugar (FBS)	\N	800.00
3	Lipid Profile	\N	2500.00
4	Urine Full Report	\N	600.00
\.


--
-- Data for Name: leave_records; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.leave_records (id, employee_id, leave_type, start_date, end_date, reason, status, approved_by) FROM stdin;
\.


--
-- Data for Name: medical_records; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.medical_records (id, patient_id, doctor_id, appointment_id, admission_id, diagnosis, treatment, notes, visit_date) FROM stdin;
1	1	3	1	\N	QASDF	QWASD	SDF	2026-12-03 11:33:17.050311+05:30
2	5	2	4	\N	gvnbgf bcghvnmj hvbnbn gh nbhj	ghgfyhb xytnn dreskj dr klmf5rt6e kghz bvxrc lngh   ghdrtxcnb fdrtxnb gytxvb nmb vbbhjvytdv ct vb vbcxgf nm gfxgf 	ghvrec  gfxrt vbdfdhjvfgf bnbdfwg  rstvhj drexqref iojhjdfd yughgdsc ui rt fytcrt sdyuuitwsrtf yudrtdfh tdytfhjg 	2026-12-07 17:11:24.699068+05:30
3	5	1	\N	\N	jht3jf.fnlr3k frk,b3i4ur2m3my2mg	\N	\N	2026-12-07 17:13:09.376173+05:30
4	5	1	\N	\N	f ytfyyt yu ytfh tvrdyuit e styf y	\N	\N	2026-12-07 17:14:53.028239+05:30
5	5	3	\N	\N	ygsbc ygs us ygshvy us gs sh dsgghs ghs	\N	\N	2026-12-07 17:17:22.71113+05:30
\.


--
-- Data for Name: medicines; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.medicines (id, name, generic_name, category, batch_no, supplier, unit_price, stock_quantity, reorder_level, expiry_date) FROM stdin;
1	fghj	rtfgvbn	34e5rty	2345	vbnm	2345.00	1	10	2028-01-07
2	bgvf	vf	gtef	42	rfgb	1234.00	30	1	2026-12-08
\.


--
-- Data for Name: patient_documents; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.patient_documents (id, patient_id, file_name, file_path, doc_type, uploaded_by, uploaded_at) FROM stdin;
\.


--
-- Data for Name: patient_messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.patient_messages (id, patient_id, subject, message, status, reply, replied_by, created_at, replied_at) FROM stdin;
1	2	dfghj	tyuijkolp	New	\N	\N	2026-12-04 10:47:46.392635+05:30	\N
2	3	pain	sadfghgjhkj	Replied	ygkaehdbn xio[qglavdm< xjlkamdvmfk,j nmjah,kf jrhyuthnm.;,kgoluekjfkjvjlnje8yfhbkcbfyuetdyhbmnxklu78dtebc uiyvekrfoi uifhnnme v h4 mvgejufh jhflkwnkdhwq  ufhwekjmnbfhjeb urh3nwf c ukhmjklhwgdhkebf u mnfjn	1	2026-12-07 09:08:54.420386+05:30	2026-12-07 17:20:29.583131+05:30
\.


--
-- Data for Name: patients; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.patients (id, patient_no, full_name, date_of_birth, gender, nic, phone, email, address, blood_group, emergency_contact_name, emergency_contact_phone, created_at, updated_at, user_id) FROM stdin;
1	P000001	Duleeka Kaveesh	2004-05-06	Male	200466701444	0766984838	kaveesh@gmail.com	Mawathagama,Meethanwala	O+	Dinuri Wickramarathna	0776010848	2026-12-02 09:39:00.546394+05:30	2026-12-02 09:39:00.546394+05:30	\N
2	P000002	Dinuri Wickramarathna	2004-06-15	Female	200466701444	0776010848	it24102742@my.sliit.lk	Dematagolla, Hindagolla	\N	\N	\N	2026-12-04 10:46:27.560918+05:30	2026-12-04 10:46:27.560918+05:30	3
3	P000003	Dinuri Wickramarathna	2004-06-15	\N	\N	0776010848	d@gmail.com	Dematagolla, Hindagolla	\N	\N	\N	2026-12-07 09:05:38.377654+05:30	2026-12-07 09:05:38.377654+05:30	5
4	P000004	Sahanya	2026-12-07	Female	200455781000	011234567	d@gmail.com	Dematagolla, Hindagolla	O+	\N	\N	2026-12-07 16:50:09.937119+05:30	2026-12-07 16:50:09.937119+05:30	\N
5	P000005	Dembatadeniya	2026-12-07	Male	200466701444	0112345678	de@gmail.com	Dematagolla, Hindagolla	\N	\N	\N	2026-12-07 16:53:01.028986+05:30	2026-12-07 16:53:01.028986+05:30	6
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payments (id, receipt_no, bill_id, amount, method, received_by, paid_at) FROM stdin;
1	RCP000001	1	2000.00	Cash	1	2026-12-07 09:46:24.624473+05:30
2	RCP000002	2	2000.00	Cash	1	2026-12-07 16:47:57.682114+05:30
3	RCP000003	3	3000.00	Cash	1	2026-12-07 17:02:50.603885+05:30
4	RCP000004	6	600.00	Cash	1	2026-12-07 17:24:24.021763+05:30
\.


--
-- Data for Name: prescription_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.prescription_items (id, prescription_id, medicine_id, dosage, frequency, duration_days, quantity) FROM stdin;
1	1	2	\N	\N	7	10
2	2	1	\N	\N	\N	346
3	3	1	\N	\N	\N	344
4	4	2	\N	\N	\N	2
\.


--
-- Data for Name: prescriptions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.prescriptions (id, medical_record_id, status, created_at, dispensed_by, dispensed_at) FROM stdin;
1	2	Dispensed	2026-12-07 17:11:24.699068+05:30	1	2026-12-07 17:11:52.849745+05:30
2	3	Cancelled	2026-12-07 17:13:09.376173+05:30	\N	\N
3	4	Dispensed	2026-12-07 17:14:53.028239+05:30	1	2026-12-07 17:15:00.490892+05:30
4	5	Dispensed	2026-12-07 17:17:22.71113+05:30	1	2026-12-07 17:18:01.21714+05:30
\.


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.roles (id, name) FROM stdin;
1	Admin
2	Doctor
3	Nurse
4	Receptionist
5	LabStaff
6	Pharmacist
7	Accountant
8	Patient
\.


--
-- Data for Name: stock_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.stock_transactions (id, medicine_id, type, quantity, reference, created_by, created_at) FROM stdin;
1	1	IN	345	Opening stock	\N	2026-12-07 09:42:58.449564+05:30
2	2	IN	43	Opening stock	\N	2026-12-07 17:08:17.827167+05:30
3	2	OUT	1	efsd	1	2026-12-07 17:08:45.839563+05:30
4	2	OUT	10	Prescription #1	1	2026-12-07 17:11:52.849745+05:30
5	1	OUT	344	Prescription #3	1	2026-12-07 17:15:00.490892+05:30
6	2	OUT	2	Prescription #4	1	2026-12-07 17:18:01.21714+05:30
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, username, password_hash, email, role_id, is_active, last_login, created_at) FROM stdin;
2	dk	$2b$10$BC3LVbnN3xqOwa8TgvFJMuWzZdQ45mDKMGHMnMXbtXEFgm7pOB/Ue	u@gmail.com	2	t	\N	2026-12-03 11:31:56.540086+05:30
3	it24102742@my.sliit.lk	$2b$10$y7luYqIog17hqSD9x6l0Pea5chUB2Qqg38pZ64h97ocpaAky/4wUO	it24102742@my.sliit.lk	8	t	2026-12-04 10:46:35.300578+05:30	2026-12-04 10:46:27.560918+05:30
6	de@gmail.com	$2b$10$25SdWDGwztHvasuacDp6IufmU7yNW6WzSI68sjDiUyakLaI4rQ59e	de@gmail.com	8	t	2026-12-07 16:53:10.734703+05:30	2026-12-07 16:53:01.028986+05:30
5	d@gmail.com	$2b$10$4oyVCUB.91s6cKmCY1sHHOOksEdpkASVTl5knzemn8tDNArwD5uxq	d@gmail.com	8	t	2026-12-07 17:21:02.881736+05:30	2026-12-07 09:05:38.377654+05:30
1	admin	$2a$06$1vrQIOaJLcn/KT2uTEyVFOWqd42YeFF6dXVspR/EhCB3bA3EmEG7G	admin@hms.local	1	t	2026-12-07 17:21:52.418522+05:30	2026-12-02 09:34:11.545945+05:30
\.


--
-- Name: admissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.admissions_id_seq', 2, true);


--
-- Name: appointments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.appointments_id_seq', 4, true);


--
-- Name: attendance_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.attendance_id_seq', 1, false);


--
-- Name: audit_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.audit_logs_id_seq', 72, true);


--
-- Name: bill_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bill_items_id_seq', 8, true);


--
-- Name: bills_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bills_id_seq', 6, true);


--
-- Name: departments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.departments_id_seq', 9, true);


--
-- Name: doctor_schedules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.doctor_schedules_id_seq', 15, true);


--
-- Name: doctors_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.doctors_id_seq', 4, true);


--
-- Name: employees_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employees_id_seq', 1, false);


--
-- Name: lab_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.lab_requests_id_seq', 1, true);


--
-- Name: lab_tests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.lab_tests_id_seq', 4, true);


--
-- Name: leave_records_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.leave_records_id_seq', 1, false);


--
-- Name: medical_records_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.medical_records_id_seq', 5, true);


--
-- Name: medicines_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.medicines_id_seq', 2, true);


--
-- Name: patient_documents_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.patient_documents_id_seq', 1, false);


--
-- Name: patient_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.patient_messages_id_seq', 2, true);


--
-- Name: patients_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.patients_id_seq', 5, true);


--
-- Name: payments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payments_id_seq', 4, true);


--
-- Name: prescription_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.prescription_items_id_seq', 4, true);


--
-- Name: prescriptions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.prescriptions_id_seq', 4, true);


--
-- Name: roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.roles_id_seq', 9, true);


--
-- Name: stock_transactions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.stock_transactions_id_seq', 6, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 6, true);


--
-- Name: admissions admissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admissions
    ADD CONSTRAINT admissions_pkey PRIMARY KEY (id);


--
-- Name: appointments appointments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_pkey PRIMARY KEY (id);


--
-- Name: attendance attendance_employee_id_attendance_date_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_employee_id_attendance_date_key UNIQUE (employee_id, attendance_date);


--
-- Name: attendance attendance_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: bill_items bill_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bill_items
    ADD CONSTRAINT bill_items_pkey PRIMARY KEY (id);


--
-- Name: bills bills_bill_no_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bills
    ADD CONSTRAINT bills_bill_no_key UNIQUE (bill_no);


--
-- Name: bills bills_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bills
    ADD CONSTRAINT bills_pkey PRIMARY KEY (id);


--
-- Name: departments departments_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_name_key UNIQUE (name);


--
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (id);


--
-- Name: doctor_schedules doctor_schedules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctor_schedules
    ADD CONSTRAINT doctor_schedules_pkey PRIMARY KEY (id);


--
-- Name: doctors doctors_license_no_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_license_no_key UNIQUE (license_no);


--
-- Name: doctors doctors_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_pkey PRIMARY KEY (id);


--
-- Name: doctors doctors_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_user_id_key UNIQUE (user_id);


--
-- Name: employees employees_employee_no_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_employee_no_key UNIQUE (employee_no);


--
-- Name: employees employees_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_pkey PRIMARY KEY (id);


--
-- Name: employees employees_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_user_id_key UNIQUE (user_id);


--
-- Name: lab_requests lab_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_requests
    ADD CONSTRAINT lab_requests_pkey PRIMARY KEY (id);


--
-- Name: lab_tests lab_tests_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_tests
    ADD CONSTRAINT lab_tests_name_key UNIQUE (name);


--
-- Name: lab_tests lab_tests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_tests
    ADD CONSTRAINT lab_tests_pkey PRIMARY KEY (id);


--
-- Name: leave_records leave_records_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_records
    ADD CONSTRAINT leave_records_pkey PRIMARY KEY (id);


--
-- Name: medical_records medical_records_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_pkey PRIMARY KEY (id);


--
-- Name: medicines medicines_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medicines
    ADD CONSTRAINT medicines_pkey PRIMARY KEY (id);


--
-- Name: patient_documents patient_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient_documents
    ADD CONSTRAINT patient_documents_pkey PRIMARY KEY (id);


--
-- Name: patient_messages patient_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient_messages
    ADD CONSTRAINT patient_messages_pkey PRIMARY KEY (id);


--
-- Name: patients patients_patient_no_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_patient_no_key UNIQUE (patient_no);


--
-- Name: patients patients_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_pkey PRIMARY KEY (id);


--
-- Name: patients patients_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_user_id_key UNIQUE (user_id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: payments payments_receipt_no_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_receipt_no_key UNIQUE (receipt_no);


--
-- Name: prescription_items prescription_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT prescription_items_pkey PRIMARY KEY (id);


--
-- Name: prescriptions prescriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_pkey PRIMARY KEY (id);


--
-- Name: roles roles_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_name_key UNIQUE (name);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: stock_transactions stock_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_transactions
    ADD CONSTRAINT stock_transactions_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: idx_appt_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_appt_date ON public.appointments USING btree (appointment_date);


--
-- Name: idx_appt_patient; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_appt_patient ON public.appointments USING btree (patient_id);


--
-- Name: idx_audit_user_time; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_user_time ON public.audit_logs USING btree (user_id, created_at);


--
-- Name: idx_bills_patient; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_bills_patient ON public.bills USING btree (patient_id);


--
-- Name: idx_lab_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_lab_status ON public.lab_requests USING btree (status);


--
-- Name: idx_medicine_expiry; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_medicine_expiry ON public.medicines USING btree (expiry_date);


--
-- Name: idx_messages_patient; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_messages_patient ON public.patient_messages USING btree (patient_id);


--
-- Name: idx_messages_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_messages_status ON public.patient_messages USING btree (status);


--
-- Name: idx_patients_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_patients_name ON public.patients USING btree (full_name);


--
-- Name: idx_patients_nic; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_patients_nic ON public.patients USING btree (nic);


--
-- Name: idx_patients_phone; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_patients_phone ON public.patients USING btree (phone);


--
-- Name: idx_records_patient; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_records_patient ON public.medical_records USING btree (patient_id);


--
-- Name: uq_doctor_slot; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_doctor_slot ON public.appointments USING btree (doctor_id, appointment_date, appointment_time) WHERE ((status)::text = ANY ((ARRAY['Scheduled'::character varying, 'Completed'::character varying])::text[]));


--
-- Name: admissions admissions_department_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admissions
    ADD CONSTRAINT admissions_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id);


--
-- Name: admissions admissions_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admissions
    ADD CONSTRAINT admissions_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id);


--
-- Name: admissions admissions_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admissions
    ADD CONSTRAINT admissions_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: appointments appointments_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: appointments appointments_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id);


--
-- Name: appointments appointments_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: attendance attendance_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE CASCADE;


--
-- Name: audit_logs audit_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: bill_items bill_items_bill_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bill_items
    ADD CONSTRAINT bill_items_bill_id_fkey FOREIGN KEY (bill_id) REFERENCES public.bills(id) ON DELETE CASCADE;


--
-- Name: bills bills_admission_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bills
    ADD CONSTRAINT bills_admission_id_fkey FOREIGN KEY (admission_id) REFERENCES public.admissions(id);


--
-- Name: bills bills_appointment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bills
    ADD CONSTRAINT bills_appointment_id_fkey FOREIGN KEY (appointment_id) REFERENCES public.appointments(id);


--
-- Name: bills bills_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bills
    ADD CONSTRAINT bills_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: bills bills_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bills
    ADD CONSTRAINT bills_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: doctor_schedules doctor_schedules_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctor_schedules
    ADD CONSTRAINT doctor_schedules_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON DELETE CASCADE;


--
-- Name: doctors doctors_department_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id);


--
-- Name: doctors doctors_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: employees employees_department_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id);


--
-- Name: employees employees_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employees
    ADD CONSTRAINT employees_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: lab_requests lab_requests_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_requests
    ADD CONSTRAINT lab_requests_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id);


--
-- Name: lab_requests lab_requests_medical_record_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_requests
    ADD CONSTRAINT lab_requests_medical_record_id_fkey FOREIGN KEY (medical_record_id) REFERENCES public.medical_records(id);


--
-- Name: lab_requests lab_requests_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_requests
    ADD CONSTRAINT lab_requests_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: lab_requests lab_requests_result_entered_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_requests
    ADD CONSTRAINT lab_requests_result_entered_by_fkey FOREIGN KEY (result_entered_by) REFERENCES public.users(id);


--
-- Name: lab_requests lab_requests_test_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lab_requests
    ADD CONSTRAINT lab_requests_test_id_fkey FOREIGN KEY (test_id) REFERENCES public.lab_tests(id);


--
-- Name: leave_records leave_records_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_records
    ADD CONSTRAINT leave_records_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.users(id);


--
-- Name: leave_records leave_records_employee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_records
    ADD CONSTRAINT leave_records_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(id) ON DELETE CASCADE;


--
-- Name: medical_records medical_records_admission_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_admission_id_fkey FOREIGN KEY (admission_id) REFERENCES public.admissions(id);


--
-- Name: medical_records medical_records_appointment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_appointment_id_fkey FOREIGN KEY (appointment_id) REFERENCES public.appointments(id);


--
-- Name: medical_records medical_records_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id);


--
-- Name: medical_records medical_records_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.medical_records
    ADD CONSTRAINT medical_records_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: patient_documents patient_documents_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient_documents
    ADD CONSTRAINT patient_documents_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id) ON DELETE CASCADE;


--
-- Name: patient_documents patient_documents_uploaded_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient_documents
    ADD CONSTRAINT patient_documents_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES public.users(id);


--
-- Name: patient_messages patient_messages_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient_messages
    ADD CONSTRAINT patient_messages_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id) ON DELETE CASCADE;


--
-- Name: patient_messages patient_messages_replied_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient_messages
    ADD CONSTRAINT patient_messages_replied_by_fkey FOREIGN KEY (replied_by) REFERENCES public.users(id);


--
-- Name: patients patients_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: payments payments_bill_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_bill_id_fkey FOREIGN KEY (bill_id) REFERENCES public.bills(id);


--
-- Name: payments payments_received_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_received_by_fkey FOREIGN KEY (received_by) REFERENCES public.users(id);


--
-- Name: prescription_items prescription_items_medicine_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT prescription_items_medicine_id_fkey FOREIGN KEY (medicine_id) REFERENCES public.medicines(id);


--
-- Name: prescription_items prescription_items_prescription_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescription_items
    ADD CONSTRAINT prescription_items_prescription_id_fkey FOREIGN KEY (prescription_id) REFERENCES public.prescriptions(id) ON DELETE CASCADE;


--
-- Name: prescriptions prescriptions_dispensed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_dispensed_by_fkey FOREIGN KEY (dispensed_by) REFERENCES public.users(id);


--
-- Name: prescriptions prescriptions_medical_record_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prescriptions
    ADD CONSTRAINT prescriptions_medical_record_id_fkey FOREIGN KEY (medical_record_id) REFERENCES public.medical_records(id) ON DELETE CASCADE;


--
-- Name: stock_transactions stock_transactions_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_transactions
    ADD CONSTRAINT stock_transactions_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: stock_transactions stock_transactions_medicine_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_transactions
    ADD CONSTRAINT stock_transactions_medicine_id_fkey FOREIGN KEY (medicine_id) REFERENCES public.medicines(id);


--
-- Name: users users_role_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.roles(id);


--
-- PostgreSQL database dump complete
--

\unrestrict dk08sK3ewuQnyalBl0k7LZXupBx9oSid0eMR8PMhxDFQzwkRC4Ejh8nBkS2fpzz

