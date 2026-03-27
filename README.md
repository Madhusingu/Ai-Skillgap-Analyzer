
# AI-Powered Skill Gap Analyzer

## Overview
A web application that allows users to upload resumes and job descriptions, extracts skills using AI, compares them using similarity matching, identifies skill gaps, and provides upskilling recommendations — all with a polished dashboard UI.

## Pages & Features

### 1. Landing/Home Page
- Hero section explaining the tool with a CTA to get started
- Brief overview of the 4-step process: Upload → Extract → Analyze → Report

### 2. Document Upload Page (Module 1)
- Drag-and-drop upload zones for Resume and Job Description
- Support for PDF, DOCX, and TXT file formats
- Document text preview panel showing parsed content
- Client-side file parsing using pdf.js and mammoth.js for DOCX

### 3. Skill Extraction View (Module 2)
- Display extracted skills from both resume and job description in categorized lists (Technical Skills, Soft Skills, Tools/Frameworks)
- Skill confidence bars showing extraction confidence percentages
- Highlighted text view showing where skills were found in the documents
- AI-powered extraction via Supabase Edge Function

### 4. Skill Gap Analysis Dashboard (Module 3)
- **Overall Match Score** — large circular percentage indicator
- **Similarity Matrix** — visual heatmap comparing resume skills vs JD skills
- **Skill Comparison Table** — side-by-side matched, partial, and missing skills with match percentages
- **Missing Skills List** — clearly highlighted skills not found in resume
- **Radar/Spider Chart** — comparing skill categories (e.g., ML, Programming, Cloud, etc.)

### 5. Recommendations & Report (Module 4)
- **Upskilling Recommendations** — personalized course/action suggestions for each missing skill
- **Role Toggle** — switch between Job Seeker and Recruiter views
- **Export Options** — download analysis as PDF or CSV report
- Bar charts and skill distribution visualizations

## Tech Approach
- **Frontend**: React + Tailwind + Recharts for visualizations
- **File Parsing**: Client-side with pdf.js (PDF) and mammoth (DOCX)
- **AI Processing**: Supabase Edge Function calling an AI model to extract skills and compute gap analysis
- **Report Export**: Client-side PDF generation with jsPDF and CSV export

## UI/UX
- Clean, modern dashboard aesthetic matching the PDF screenshots
- Step-by-step wizard flow: Upload → Extract → Analyze → Report
- Progress indicators between steps
- Responsive design for desktop and tablet

