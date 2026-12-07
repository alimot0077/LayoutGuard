#!/bin/sh
# Counters only: no text, titles, application names or identifying host data.
exec gdbus call --session --dest org.gnome.Shell --object-path /org/layoutguard/Diagnostics --method org.layoutguard.Diagnostics.Counts
