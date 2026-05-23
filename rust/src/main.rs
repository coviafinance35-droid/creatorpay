use warp::Filter;
use serde::{Deserialize, Serialize};
use std::convert::Infallible;
use std::sync::Arc;
use tokio::sync::RwLock;
use uuid::Uuid;

mod models;
mod handlers;
mod network;

use models::{ClaimRequest, DistributionRequest, NetworkState};

#[tokio::main]
async fn main() {
    env_logger::init();
    
    let state = Arc::new(RwLock::new(NetworkState::new()));
    
    // BagsFM Network Routes
    let health = warp::path("health")
        .and(warp::get())
        .map(|| warp::reply::json(&serde_json::json!({"status": "ok"})));
    
    let claim_state = state.clone();
    let create_claim = warp::path("claims")
        .and(warp::post())
        .and(warp::body::json())
        .and_then(move |req: ClaimRequest| {
            let state = claim_state.clone();
            handlers::handle_create_claim(req, state)
        });
    
    let check_state = state.clone();
    let check_claim = warp::path!("claims" / String)
        .and(warp::get())
        .and_then(move |claim_id: String| {
            let state = check_state.clone();
            handlers::handle_check_claim(claim_id, state)
        });
    
    let distribute_state = state.clone();
    let distribute_tokens = warp::path("distribute")
        .and(warp::post())
        .and(warp::body::json())
        .and_then(move |req: DistributionRequest| {
            let state = distribute_state.clone();
            handlers::handle_distribute_tokens(req, state)
        });
    
    let status_state = state.clone();
    let distribution_status = warp::path!("distribute" / String)
        .and(warp::get())
        .and_then(move |dist_id: String| {
            let state = status_state.clone();
            handlers::handle_distribution_status(dist_id, state)
        });
    
    let routes = health
        .or(create_claim)
        .or(check_claim)
        .or(distribute_tokens)
        .or(distribution_status)
        .recover(handle_rejection);
    
    let port = std::env::var("RUST_PORT")
        .unwrap_or_else(|_| "3002".to_string())
        .parse::<u16>()
        .expect("Invalid port");
    
    println!("BagsFM Network running on 0.0.0.0:{}", port);
    
    warp::serve(routes)
        .run(([0, 0, 0, 0], port))
        .await;
}

async fn handle_rejection(err: warp::Rejection) -> Result<impl warp::Reply, Infallible> {
    let code;
    let message;
    
    if err.is_not_found() {
        code = warp::http::StatusCode::NOT_FOUND;
        message = "Not Found";
    } else if err.is_method_not_allowed() {
        code = warp::http::StatusCode::METHOD_NOT_ALLOWED;
        message = "Method Not Allowed";
    } else {
        code = warp::http::StatusCode::INTERNAL_SERVER_ERROR;
        message = "Internal Server Error";
    }
    
    let json = warp::reply::json(&serde_json::json!({
        "error": message,
    }));
    
    Ok(warp::reply::with_status(json, code))
}
