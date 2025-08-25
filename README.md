# Airline Demand Analyzer

A web application for analyzing airline booking market demand trends across Australian cities. This tool provides insights into flight prices, popular routes, and travel trends.

## Features

- **Flight Search**: Search for flights between Australian cities
- **Price Trends**: Visualize price trends over time
- **Popular Routes**: Discover the most popular flight routes
- **Demand Analysis**: Analyze demand patterns by time of day and season
- **Responsive Design**: Works on desktop and mobile devices

## Prerequisites

- Python 3.8+
- pip (Python package manager)
- Web browser with JavaScript enabled

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/airline-demand-analyzer.git
   cd airline-demand-analyzer
   ```

2. **Create a virtual environment** (recommended)
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: .\venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   Create a `.env` file in the project root with the following content:
   ```
   FLASK_APP=app
   FLASK_ENV=development
   SECRET_KEY=your-secret-key-here
   AVIASTACK_API_KEY=e2f7e5f9bee9b28e4b025dc0142604d4
   ```

   Note: You'll need to sign up for a free API key at [AviationStack](https://aviationstack.com/) for live flight data.

## Running the Application

1. **Start the development server**
   ```bash
   flask run
   ```

2. **Open your web browser** and navigate to:
   ```
   http://localhost:5000
   ```

## Project Structure

```
airline_demand_analyzer/
├── app/
│   ├── __init__.py         # Flask application factory
│   ├── config.py           # Configuration settings
│   ├── routes.py           # Application routes
│   ├── data_collector.py   # Data collection and processing
│   ├── static/
│   │   ├── css/
│   │   │   └── styles.css  # Custom styles
│   │   ├── js/
│   │   │   └── main.js     # Frontend JavaScript
│   │   └── img/            # Image assets
│   └── templates/
│       ├── base.html       # Base template
│       └── index.html      # Main page
├── tests/                  # Unit tests
├── data/                   # Data storage
├── requirements.txt        # Python dependencies
└── README.md               # This file
```

## API Endpoints

- `GET /` - Main application interface
- `GET /api/flight-data` - Get flight data
  - Parameters:
    - `origin` - Origin airport code (e.g., 'SYD')
    - `destination` - Destination airport code (e.g., 'MEL')
    - `start_date` - Start date (YYYY-MM-DD)
    - `end_date` - End date (YYYY-MM-DD, optional)
    - `adults` - Number of passengers (default: 1)

- `GET /api/trends` - Get market trends
- `GET /api/airports` - Search for airports (autocomplete)
  - Parameters:
    - `q` - Search query

## Testing

To run the test suite:

```bash
pytest
```

## Deployment

For production deployment, consider using:

1. **Gunicorn** as the WSGI server:
   ```bash
   pip install gunicorn
   gunicorn -w 4 'app:create_app()'
   ```

2. **Docker** (create a `Dockerfile`):
   ```dockerfile
   FROM python:3.9-slim
   WORKDIR /app
   COPY requirements.txt .
   RUN pip install --no-cache-dir -r requirements.txt
   COPY . .
   CMD ["gunicorn", "--bind", "0.0.0.0:5000", "app:create_app()"]
   ```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [AviationStack](https://aviationstack.com/) for flight data API
- [Bootstrap](https://getbootstrap.com/) for responsive design
- [Plotly](https://plotly.com/) for interactive charts
- [Font Awesome](https://fontawesome.com/) for icons

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
