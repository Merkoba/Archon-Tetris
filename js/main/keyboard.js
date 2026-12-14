Tetris.move_left_pressed = false
Tetris.move_right_pressed = false
Tetris.move_down_pressed = false
Tetris.last_horizontal = `left`

// Compare a key event against a configured control
// Single characters ignore case so Caps Lock or Shift don't break letter bindings
Tetris.key_is = function(e, control) {
  if (!control || !e.key) {
    return false
  }

  if (e.key === control) {
    return true
  }

  if ((e.key.length === 1) && (control.length === 1)) {
    return e.key.toLowerCase() === control.toLowerCase()
  }

  return false
}

Tetris.start_key_detection = function() {
  document.addEventListener(`keydown`, (e) => {
    if (e.key === `F1`) {
      e.preventDefault()
    }
        
    if (Tetris.piece_picker_active && !Tetris.modal_open && !Tetris.game_paused) {
      if (Tetris.key_is(e, Tetris.controls.piece_picker_next)) {
        Tetris.show_next_piece_picker_wheel_item()
        e.preventDefault()
        return false
      }
      else if (Tetris.key_is(e, Tetris.controls.piece_picker_previous)) {
        Tetris.show_previous_piece_picker_wheel_item()
        e.preventDefault()
        return false
      }
      else if (Tetris.key_is(e, Tetris.controls.piece_picker_select)) {
        Tetris.submit_piece_picker()
        e.preventDefault()
        return false
      }

      if ((e.key !== `Escape`) && (e.key !== `F1`)) {
        return false
      }
    }

    if (Tetris.game_started && !Tetris.modal_open && !Tetris.game_paused && !Tetris.piece_picker_active) {
      if (Tetris.key_is(e, Tetris.controls.rotate_right)) {
        Tetris.rotate_piece(`right`)
        e.preventDefault()
        return false
      }
      else if (Tetris.key_is(e, Tetris.controls.rotate_left)) {
        Tetris.rotate_piece(`left`)
        e.preventDefault()
        return false
      }

      if (!e.repeat) {
        if (Tetris.key_is(e, Tetris.controls.activate_pow)) {
          Tetris.activate_pow()
          e.preventDefault()
          return false
        }
        else if (Tetris.key_is(e, Tetris.controls.soft_drop)) {
          Tetris.soft_drop()
          e.preventDefault()
          return false
        }

        else if (Tetris.key_is(e, Tetris.controls.hard_drop)) {
          Tetris.hard_drop()
          e.preventDefault()
          return false
        }

        else if (Tetris.key_is(e, Tetris.controls.move_left)) {
          Tetris.move_left_pressed = true
          Tetris.last_horizontal = `left`
          Tetris.move_sideways(`left`)
          Tetris.restart_move_interval()
          e.preventDefault()
          return false
        }

        else if (Tetris.key_is(e, Tetris.controls.move_right)) {
          Tetris.move_right_pressed = true
          Tetris.last_horizontal = `right`
          Tetris.move_sideways(`right`)
          Tetris.restart_move_interval()
          e.preventDefault()
          return false
        }

        else if (Tetris.key_is(e, Tetris.controls.move_down)) {
          Tetris.move_down_pressed = true
          Tetris.move_down(`keyboard`)
          Tetris.restart_move_interval()
          e.preventDefault()
          return false
        }

        else if (Tetris.key_is(e, Tetris.controls.hold)) {
          Tetris.do_hold_piece()
          e.preventDefault()
          return false
        }
      }
    }

    if (!Tetris.on_intro && !Tetris.first_game_started && Tetris.msg_menu.is_open() && (Tetris.msg_menu.num_open() === 1)) {
      if (e.key === `Enter`) {
        Tetris.conditional_start_game()
      }
    }

    if ((Tetris.game_started || Tetris.on_countdown) && !Tetris.modal_open) {
      if (e.key === `Escape`) {
        Tetris.show_menu()
        e.preventDefault()
        return false
      }
            
      else if (e.key === `F1`) {
        Tetris.toggle_pause_game()
        e.preventDefault()
        return false
      }
    }

    else if (Tetris.on_intro) {
      // The first time help is closed by its own window
      if (!Tetris.on_first_time_help) {
        Tetris.hide_intro()
      }
    }
    else if (!Tetris.modal_open && Tetris.first_game_started && (e.key === `Escape`)) {
      // After a game ends the menu must still be reachable from the keyboard
      Tetris.show_menu()
      e.preventDefault()
    }
  })

  document.addEventListener(`keyup`, (e) => {
    if (Tetris.key_is(e, Tetris.controls.move_left)) {
      Tetris.move_left_pressed = false
    }

    else if (Tetris.key_is(e, Tetris.controls.move_right)) {
      Tetris.move_right_pressed = false
    }

    else if (Tetris.key_is(e, Tetris.controls.move_down)) {
      Tetris.move_down_pressed = false
    }

    if (!Tetris.move_left_pressed && !Tetris.move_right_pressed && !Tetris.move_down_pressed) {
      Tetris.stop_move_interval()
    }
  })

  Tetris.start_move_interval = function() {
    Tetris.move_interval_timeout = setTimeout(function() {
      Tetris.move_interval = setInterval(function() {
        if (Tetris.game_started && !Tetris.modal_open && !Tetris.game_paused) {
          // With both directions held the most recent one wins
          if (Tetris.move_left_pressed && Tetris.move_right_pressed) {
            Tetris.move_sideways(Tetris.last_horizontal)
          }
          else if (Tetris.move_left_pressed) {
            Tetris.move_sideways(`left`)
          }
          else if (Tetris.move_right_pressed) {
            Tetris.move_sideways(`right`)
          }
        
          if (Tetris.move_down_pressed) {
            Tetris.move_down(`keyboard`)
          }
        }
      }, 80)
    }, 100)
  } 
    
  Tetris.stop_move_interval = function() {
    clearTimeout(Tetris.move_interval_timeout)
    clearInterval(Tetris.move_interval)
  }

  Tetris.restart_move_interval = function() {
    Tetris.stop_move_interval()
    Tetris.start_move_interval()
  }

  Tetris.stop_and_clear_move_interval = function() {
    Tetris.stop_move_interval()
    Tetris.move_left_pressed = false
    Tetris.move_right_pressed = false
    Tetris.move_down_pressed = false
  }
}