#!/bin/bash

# Check if Java is already installed
if ! command -v java &> /dev/null
then
    echo "Java is not installed. Installing now..."
    sudo apt-get update
    sudo apt-get install -y default-jre

    # Verify Java installation
    if command -v java &> /dev/null
    then
        echo "Java installed successfully."
    else
        echo "Java installation failed."
        exit 1
    fi
else
    echo "Java is already installed."
fi
