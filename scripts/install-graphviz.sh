#!/bin/bash

# Check if GraphViz is already installed
if ! command -v dot &> /dev/null
then
    echo "GraphViz is not installed. Installing now..."
    apt-get update
    apt-get install -y graphviz
else
    echo "GraphViz is already installed."
fi