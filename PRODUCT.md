# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Mixed, no single priority: technical hiring managers who read the work closely, recruiters who skim in under a minute (served by the classic 2D view), and peers in the PLM / Dassault Systèmes world. All are deciding whether Sanah is worth a conversation.

## Product Purpose
Personal portfolio of Sanah Naik, Technical Consultant at Dassault Systèmes India (since June 2024; intern from Feb 2024), Pune. It must show both sides equally: she writes the software, and she deploys and runs the 3DEXPERIENCE systems it lives on. Success = a visitor understands that dual role in seconds and reaches out, downloads the résumé, or tries Fluent Notes.

## Positioning
A full-stack engineer who learned infrastructure deeply on a real enterprise platform and brings that depth to everything she builds. Dassault Systèmes and 3DEXPERIENCE are named as where she learned and grew, not as her specialty. Lessons to carry: how big systems work end to end (servers, databases, networking, deployment, application layer); debugging production across the whole stack; building tools (InfraInsight, PCS Monitoring) that solved real problems for her team; working directly with clients and turning their problems into working solutions. Target role: full-stack / platform engineering.

## Operating Context
Visitors arrive from LinkedIn, GitHub, or a résumé link, on laptops (often mid-range) and phones. Hosted on GitHub Pages at sanah-naik.github.io/portfolio via a GitHub Actions Vite build.

## Capabilities and Constraints
- Never name customers. Describe by industry: "a ship-classification society", "a large automotive manufacturer". Do not mention the shipyard migration or IntegrationHub.
- Automotive PLM→SAP integration: she worked on it (not the lead/DS contact).
- Internal tools (InfraInsight, PCS Monitoring, Skills Intelligence Platform) are standalone, used internally by DS's systems team. Internal code is not public; screenshots must hide internal hostnames.
- Alohomora: no specific cryptography claims.
- Needs: 3D experience (Three.js / R3F), designed loading screen, mobile fallback, "classic view" 2D toggle with the same content, fast and responsive.

## Brand Commitments
Voice: direct, specific, a little personality, no buzzwords. The theme must not reference 3DEXPERIENCE, PLM, CAD or engineering drawings: the line-drawn style is its own aesthetic. Moody, premium, cinematic, not gamey. The current site (generic gradients, cards, stock phrases) is an anti-reference.

## Evidence on Hand
- Ship-classification client: Jenkins pipeline cut a deployment from ~30 min to ~5 min; 46 priority issues fixed and deployed on the WebTM hull-thickness app (57 commits); 54 commits on the e-Plan drawing-approval system; HTTP/2 rollout; VAPT fixes; UAT sign-off.
- Automotive client: PLM→SAP material-master and BOM integration (JPOs, web services, APIs); daily build deployments.
- InfraInsight: React + Express + Socket.io, ~19k lines, PowerShell/SSH metrics, service control, Oracle DB monitor, license (DSLS) and JMX parsing, log tail, local LLM assistant; merged five earlier tools.
- PCS Monitoring (Performance, Capacity & Scalability): v1 Oct 2026 Python/FastAPI with JMeter load tests; v2 Dec 2026 Spring Boot 4 + React 19, agentless (WinRM/SSH), auto-discovery, TomEE JMX, Oracle/MSSQL, 1-year history, demo mode.
- Skills Intelligence Platform: 27/28 commits; LDAP login, manager and team-readiness dashboards, PDF reports, scheduled jobs.
- Fluent Notes: public repo github.com/sanah-naik/Fluent-Notes, v1.0.0 release, Electron, used daily by her; README GIFs in GitHub/Sticky_Notes_Tool/assets.
- Alohomora: team credential vault (React, Express, SQLite/MSSQL), used by her DS team.
- ECG research: paper-ECG images → 1-D signals → soft-voting ensemble (KNN, SVM, RF), 4 classes, ~95% accuracy. Published: IEEE INDIACom-2024 (doi 10.23919/INDIACom61295.2024.10498810) and Springer IJIT 16(8), 2024 (doi 10.1007/s41870-024-02086-4). Dataset: Mendeley 12-lead ECG images.
- Certifications: DS Infrastructure Consultant (Mar 2025), 3DEXPERIENCE Architecture Fundamentals L1 (Jun 2025), Installation Fundamentals L1 (Feb 2025), AWS Cloud Practitioner (2024). B.E. Computer Engineering, BVCOEW Pune, 2020–2024.
- No testimonials, adoption counts, or user numbers exist: do not invent them.

## Product Principles
1. Both sides, always paired: every piece of software shown next to the system it runs on.
2. Specific over impressive: real numbers and real mechanisms, never adjectives.
3. Never overstate: status, scale and claims exactly as confirmed.
4. The skimmer and the explorer get the same truth, at different depths.

## Accessibility & Inclusion
Respect prefers-reduced-motion; full content reachable without WebGL via the classic view; keyboard navigable.
