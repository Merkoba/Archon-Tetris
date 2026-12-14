const Tetris = {}

Tetris.debug = false
Tetris.ls_first_time = `ls_first_time`

Tetris.init = function() {
  Tetris.game_started = false
  Tetris.woosh_count = 5

  Tetris.create_pieces()
  Tetris.compile_templates()
  Tetris.start_windows()
  Tetris.setup_options()
  Tetris.init_random()
  Tetris.start_key_detection()
  Tetris.setup_audio()
  Tetris.setup_separators()
  Tetris.setup_click_events()
  Tetris.setup_controls()
  Tetris.setup_theme()
  Tetris.start_hide_intro_timeout()
  Tetris.start_visibility_listeners()
  Tetris.start_unload_events()
  Tetris.start_cursor_events()
  Tetris.on_intro = true
  Tetris.first_game_started = false
  Tetris.current_texture_preview = 0

  let intro_played = false

  $(`#sound_intro`)[0].oncanplay = function() {
    if (intro_played) {
      return
    }

    intro_played = true

    if (Tetris.options.sound_effects) {
      Tetris.safe_play($(`#sound_intro`)[0])
    }
  }
}

Tetris.init_random = function() {
  Tetris.seed = Tetris.options.seed || Date.now().toString().slice(-3)
  Tetris.random = new Math.seedrandom(Tetris.seed)
  Tetris.random_2 = new Math.seedrandom(Tetris.seed)
  Tetris.random_3 = new Math.seedrandom(Tetris.seed)
}

Tetris.init_variables = function() {
  Tetris.game = $(`#game`)

  Tetris.block_size = Tetris.get_fitted_block_size()
  Tetris.num_horizontal_blocks = Tetris.options.number_of_columns
  Tetris.num_vertical_blocks = Tetris.options.number_of_rows

  Tetris.game_width = Tetris.num_horizontal_blocks * Tetris.block_size
  Tetris.game_height = Tetris.num_vertical_blocks * Tetris.block_size

  Tetris.game.css(`width`, `${Tetris.game_width}px`)
  Tetris.game.css(`height`, `${Tetris.game_height}px`)

  Tetris.init_random()
  Tetris.info(`Using seed: ${Tetris.seed}`)

  Tetris.original_number_of_rows = Tetris.options.number_of_rows
  Tetris.original_number_of_columns = Tetris.options.number_of_columns
  Tetris.original_block_size = Tetris.options.block_size
  Tetris.original_seed = Tetris.options.seed
  Tetris.original_fit_to_window = Tetris.options.fit_to_window
}

// The configured block size, shrunk if the board would not fit in the window
Tetris.get_fitted_block_size = function() {
  let size = Tetris.options.block_size

  if (!Tetris.options.fit_to_window) {
    return size
  }

  let main = $(`#main`)
  let padding_y = parseInt(main.css(`padding-top`)) + parseInt(main.css(`padding-bottom`))
  let padding_x = parseInt(main.css(`padding-left`)) + parseInt(main.css(`padding-right`))
  let gap = parseInt($(`#main_container`).css(`row-gap`)) || 0
  let frame = $(`#game_container`).outerHeight() - $(`#game_container`).height()
  let sidebars = 0

  for (let id of [`#sidebar_left`, `#sidebar_right`]) {
    if ($(id).css(`display`) !== `none`) {
      sidebars += $(id).outerWidth(true) + gap
    }
  }

  let height = window.innerHeight - padding_y - $(`#topbar`).outerHeight(true) - gap - frame
  let width = window.innerWidth - padding_x - sidebars - frame
  let fit_y = Math.floor(height / Tetris.options.number_of_rows)
  let fit_x = Math.floor(width / Tetris.options.number_of_columns)
  let fit = Math.min(fit_y, fit_x)

  if (isNaN(fit)) {
    return size
  }

  return Math.max(4, Math.min(size, fit))
}

Tetris.start_game = function(initial = false) {
  Tetris.game_started = false
  Tetris.piece_active = false
  Tetris.current_piece = undefined
  Tetris.game_paused = false

  Tetris.stop_descent_timeout()
  Tetris.stop_soft_drop_timeout()
  Tetris.stop_lock_timeout()
  Tetris.stop_and_clear_move_interval()
  Tetris.stop_time_check_interval()
  Tetris.stop_countdown()
  Tetris.init_variables()
  Tetris.create_grid()
  Tetris.create_pieces()

  Tetris.score = 0
  Tetris.level = 0
  Tetris.combo = 0
  Tetris.combo_charged = false
  Tetris.pieces_delivered = 0
  Tetris.level_charge = 0
  Tetris.previews = []
  Tetris.max_combo = 0
  Tetris.lines_cleared = 0
  Tetris.pow = 0
  Tetris.pow_charge = 0
  Tetris.pows_earned = 0
  Tetris.pows_used = 0
  Tetris.pow_active = false
  Tetris.piece_picker_active = false
  Tetris.start_descent_after_unpause = false
  Tetris.start_lock_after_unpause = false
  Tetris.start_soft_drop_after_unpause = false
  Tetris.piece_active_before_pause = false
  Tetris.lock_from_after_unpause = undefined
  Tetris.queued_left = 0
  Tetris.show_piece_picker_next = false
  Tetris.big_piece_next = false
  Tetris.time_paused = 0
  Tetris.pieces_placed = 0
  Tetris.big_piece_charge = 0
  Tetris.friend_charge = 0
  Tetris.friend_piece_charge = 0
  Tetris.friend_active = false
  Tetris.current_friend = false
  Tetris.current_friend_power = false
  Tetris.current_piece_picker_wheel_item = 0
  Tetris.placed_id = 1
  Tetris.placed_block_id = 1
  Tetris.placed_element_data = {}
  Tetris.hold_piece = false
  Tetris.speed_multiplier = 1
  Tetris.score_multiplier = 1

  $(`#hold_piece_element`).html(``)
  $(`#toasts`).html(``)
  $(`#paused`).css(`display`, `none`)
  $(`#piece_picker`).css(`display`, `none`)
  $(`#queued_left`).text(``)
  $(`#menu_game_over`).css(`display`, `none`)
  $(`#friend`).css(`visibility`, `hidden`)

  Tetris.remove_friend()
  Tetris.setup_previews()
  Tetris.set_score_text()
  Tetris.set_level_text()
  Tetris.set_speed_text()
  Tetris.set_seed_text()
  Tetris.set_pow_text()
  Tetris.close_all_windows()

  if (!initial) {
    Tetris.make_game_start()
  }
}

Tetris.make_game_start = function() {
  Tetris.first_game_started = true
  $(`#menu_restart`).text(`Restart`)
  Tetris.close_all_windows()
  Tetris.start_countdown()
  Tetris.start_music(true)
}

Tetris.do_start_game = function() {
  Tetris.on_countdown = false
  Tetris.game_paused = false
  Tetris.game_started = true
  Tetris.time_paused = 0
  Tetris.game_started_date = Date.now()
  Tetris.start_time_check_interval()

  Tetris.stop_countdown()

  if (!Tetris.debug) {
    Tetris.place_next_piece()
  }
}

Tetris.stop_countdown = function() {
  clearInterval(Tetris.countdown_interval)
  $(`#countdown`).css(`display`, `none`)
}

Tetris.start_countdown = function() {
  let n = 3

  Tetris.set_countdown_text(n)
  $(`#countdown`).css(`display`, `block`)

  Tetris.play_sound(`countdown`)

  Tetris.countdown_interval = setInterval(function() {
    if (Tetris.game_paused) {
      return false
    }

    n -= 1

    if (n === 0) {
      Tetris.do_start_game()
      Tetris.play_sound(`game_started`)
    }
    else {
      Tetris.set_countdown_text(n)
      Tetris.play_sound(`countdown`)
    }
  }, 1000)

  Tetris.on_countdown = true
}

Tetris.set_countdown_text = function(n) {
  let el = $(`#countdown`)
  el.text(n)

  // Restart the pop animation
  el.removeClass(`countdown_pop`)
  void el[0].offsetWidth
  el.addClass(`countdown_pop`)
}

Tetris.on_game_over = function(title = `Game Over`) {
  if (!Tetris.game_started) {
    return false
  }

  Tetris.info(`Game Over`)
  Tetris.game_over_date = Date.now()
  Tetris.game_started = false
  Tetris.piece_active = false
  Tetris.game_paused = false
  Tetris.on_countdown = false
  Tetris.piece_picker_active = false
  Tetris.doing_soft_drop = false
  Tetris.stop_descent_timeout()
  Tetris.stop_soft_drop_timeout()
  Tetris.stop_lock_timeout()
  Tetris.stop_and_clear_move_interval()
  Tetris.stop_time_check_interval()
  Tetris.stop_music()
  $(`#piece_picker`).css(`display`, `none`)
  $(`#paused`).css(`display`, `none`)

  let time = Tetris.game_over_date - Tetris.time_paused - Tetris.game_started_date

  $(`#game_over_level`).text(Tetris.format_number(Tetris.level))
  $(`#game_over_score`).text(Tetris.format_number(Tetris.score))
  $(`#game_over_time`).text(Tetris.format_duration(time))
  $(`#game_over_pieces_placed`).text(Tetris.format_number(Tetris.pieces_placed))
  $(`#game_over_lines_cleared`).text(Tetris.format_number(Tetris.lines_cleared))
  $(`#game_over_max_combo`).text(Tetris.format_number(Tetris.max_combo))
  $(`#game_over_pows_earned`).text(Tetris.format_number(Tetris.pows_earned))
  $(`#game_over_pows_used`).text(Tetris.format_number(Tetris.pows_used))

  Tetris.msg_game_over.set_title(title)
  Tetris.msg_game_over.show()

  Tetris.play_sound(`game_over`)
  $(`#menu_game_over`).css(`display`, `block`)
}

Tetris.pause_game = function() {
  if ((!Tetris.game_started && !Tetris.on_countdown) || Tetris.game_paused) {
    return false
  }

  Tetris.piece_active_before_pause = Tetris.piece_active
  Tetris.game_paused = true
  Tetris.piece_active = false

  Tetris.stop_music()
  Tetris.stop_and_clear_move_interval()

  if (Tetris.game_started) {
    Tetris.start_descent_after_unpause = Tetris.descent_timeout_active

    if (Tetris.descent_timeout_active) {
      Tetris.stop_descent_timeout()
    }

    Tetris.start_soft_drop_after_unpause = Tetris.doing_soft_drop

    if (Tetris.doing_soft_drop) {
      Tetris.stop_soft_drop_timeout()
      Tetris.doing_soft_drop = false
    }

    Tetris.start_lock_after_unpause = Tetris.piece_getting_locked

    if (Tetris.piece_getting_locked) {
      Tetris.stop_lock_timeout()
    }
  }

  $(`#paused`).css(`display`, `flex`)

  Tetris.pause_date = Date.now()
}

Tetris.unpause_game = function() {
  if ((!Tetris.game_started && !Tetris.on_countdown) || !Tetris.game_paused) {
    return false
  }

  Tetris.game_paused = false
  Tetris.start_music()

  if (Tetris.game_started) {
    Tetris.time_paused += Date.now() - Tetris.pause_date

    if (Tetris.start_lock_after_unpause) {
      Tetris.start_lock_after_unpause = false
      Tetris.start_lock_timeout(Tetris.lock_from_after_unpause)
    }
    else if (!Tetris.piece_picker_active) {
      Tetris.piece_active = Tetris.piece_active_before_pause
    }

    if (Tetris.start_descent_after_unpause) {
      Tetris.start_descent_after_unpause = false
      Tetris.start_descent_timeout()
    }

    if (Tetris.start_soft_drop_after_unpause) {
      Tetris.start_soft_drop_after_unpause = false
      Tetris.do_soft_drop()
    }
  }

  $(`#paused`).css(`display`, `none`)
}

Tetris.toggle_pause_game = function() {
  if (Tetris.game_paused) {
    Tetris.unpause_game()
  }
  else {
    Tetris.pause_game()
  }
}

Tetris.set_score_text = function() {
  let s = `${Tetris.score}`
  $(`#score_text`).text(Tetris.format_number(s))
}

Tetris.add_score = function(n) {
  let score = Math.round(n * Tetris.score_multiplier)
  Tetris.score += score
  Tetris.set_score_text()

  if (n > 10) {
    Tetris.info(`Score increased by: ${score}`)
  }

  if (Tetris.options.goal_type === `score`) {
    if (Tetris.score >= Tetris.options.goal) {
      Tetris.on_game_over(`Score Goal Met`)
    }
  }

  return score
}

Tetris.set_level_text = function() {
  $(`#level_text`).text(Tetris.level)
}

Tetris.charge_combo = function() {
  if (Tetris.combo_charged) {
    Tetris.combo += 1

    if (Tetris.combo > Tetris.max_combo) {
      Tetris.max_combo = Tetris.combo
    }
  }
  else {
    Tetris.combo_charged = true
  }
}

Tetris.reset_combo = function() {
  Tetris.combo_charged = false
  Tetris.combo = 0
}

Tetris.hide_intro = function() {
  Tetris.stop_hide_intro_timeout()

  if (Tetris.check_first_time()) {
    return false
  }

  Tetris.on_intro = false

  Tetris.start_game(true)
  Tetris.msg_menu.show()

  $(`#intro`).css(`opacity`, 0)

  setTimeout(function() {
    $(`#intro`).css(`display`, `none`)
  }, 1000)
}

Tetris.start_music = function(reset = false) {
  if (!Tetris.options.music) {
    return false
  }

  if (!Tetris.game_started && !Tetris.on_countdown) {
    return false
  }

  if (reset) {
    $(`#music`)[0].pause()
    $(`#music`)[0].currentTime = 0
  }

  $(`#music`)[0].loop = true
  Tetris.safe_play($(`#music`)[0])
}

// Autoplay policies and quick restarts can reject play()
// Swallow those so they don't surface as unhandled errors
Tetris.safe_play = function(audio) {
  try {
    let promise = audio.play()

    if (promise && promise.catch) {
      promise.catch(function() {})
    }
  }
  catch (err) {
    // Ignore
  }
}

Tetris.stop_music = function() {
  $(`#music`)[0].pause()
}

Tetris.setup_audio = function() {
  $(`#music`)[0].volume = 0.25
}

Tetris.start_windows = function() {
  let common =
    {
      before_show() {
        Tetris.pause_game()
        Tetris.show_mouse_cursor()
      },
      after_show() {
        Tetris.modal_open = true
      },
      after_close() {
        if (!Tetris.msg_menu.any_open()) {
          Tetris.modal_open = false
          Tetris.unpause_game()
          Tetris.start_hide_mouse_cursor_timeout()
        }
      },
    }

  let titlebar =
    {
      enable_titlebar: true,
      center_titlebar: true,
      window_inner_x_class: `!titlebar_inner_x`,
      titlebar_class: `!unselectable`,
    }

  Tetris.msg_menu = Msg.factory(
    {

      ...common,
      id: `menu`,
      before_close() {
        if (!Tetris.first_game_started) {
          return false
        }
      },
    },
  )

  Tetris.msg_options = Msg.factory(
    {

      ...common,
      ...titlebar,
      id: `options`,
      window_height: `min(35rem, 88vh)`,
      window_min_height: `min(35rem, 88vh)`,
      window_max_height: `min(35rem, 88vh)`,
      after_close() {
        Tetris.on_options_close()
        common.after_close()
      },
    },
  )

  Tetris.msg_help = Msg.factory(
    {

      ...titlebar,
      ...common,
      id: `help`,
      after_close() {
        if (Tetris.on_first_time_help) {
          Tetris.on_first_time_help = false
          Tetris.hide_intro()
        }

        common.after_close()
      },
    },
  )

  Tetris.msg_game_over = Msg.factory(
    {

      ...titlebar,
      ...common,
      id: `game_over`,
    },
  )

  Tetris.msg_controls = Msg.factory(
    {

      ...titlebar,
      ...common,
      id: `controls`,
    },
  )

  Tetris.msg_texture_preview = Msg.factory(
    {

      ...titlebar,
      ...common,
      id: `texture_preview`,
    },
  )

  Tetris.msg_theme = Msg.factory(
    {

      ...titlebar,
      ...common,
      id: `theme`,
    },
  )

  Tetris.msg_menu.set(Tetris.template_menu())
  Tetris.msg_options.set(Tetris.template_options())
  Tetris.msg_options.set_title(`Options`)
  Tetris.msg_help.set(Tetris.template_help())
  Tetris.msg_help.set_title(`Help`)
  Tetris.msg_game_over.set(Tetris.template_game_over())
  Tetris.msg_game_over.set_title(`Game Over`)
  Tetris.msg_controls.set(Tetris.template_controls())
  Tetris.msg_controls.set_title(`Controls`)
  Tetris.msg_texture_preview.set(Tetris.template_texture_preview())
  Tetris.msg_theme.set(Tetris.template_theme())
  Tetris.msg_theme.set_title(`Theme`)
}

Tetris.compile_templates = function() {
  $(`.template`).each(function() {
    let id = $(this).attr(`id`)
    Tetris[id] = Handlebars.compile($(`#${id}`).html())
  })
}

Tetris.setup_click_events = function() {
  $(`#intro`).click(function() {
    if (Tetris.on_intro) {
      Tetris.hide_intro()
    }
  })

  $(`#menu`).click(function() {
    Tetris.show_menu()
  })

  $(`#menu_restart`).click(function() {
    Tetris.conditional_start_game()
  })

  $(`#menu_options`).click(function() {
    Tetris.show_options()
  })

  $(`#menu_help`).click(function() {
    Tetris.show_help()
  })

  $(`#menu_theme`).click(function() {
    Tetris.show_theme()
  })

  $(`#menu_game_over`).click(function() {
    Tetris.msg_game_over.show()
  })

  $(`#menu_reset`).click(function() {
    Tetris.reset_all()
  })

  $(`#game_over_play_again`).click(function() {
    Tetris.start_game()
  })

  $(`#options_reset_button`).click(function() {
    Tetris.reset_options()
  })

  $(`#menu_controls`).click(function() {
    Tetris.show_controls()
  })

  $(`#controls_reset`).click(function() {
    Tetris.reset_controls()
  })

  $(`#help_options`).click(function() {
    Tetris.show_options()
  })

  $(`#help_controls`).click(function() {
    Tetris.show_controls()
  })

  $(`#help_theme`).click(function() {
    Tetris.show_theme()
  })

  $(`#texture_preview_random`).click(function() {
    Tetris.set_random_block_texture()
  })

  $(`#texture_preview_previous`).click(function() {
    Tetris.set_previous_block_texture()
  })

  $(`#texture_preview_element`).on(`click`, `.piece`, function() {
    Tetris.show_texture_preview(true)
  })

  $(`#theme_reset`).click(function() {
    Tetris.reset_theme()
  })

  $(`#paused`).click(function() {
    Tetris.unpause_game()
  })

  // Mouse support for the piece picker
  $(`#piece_picker_wheel_arrow_left`).click(function() {
    if (Tetris.piece_picker_active && !Tetris.game_paused) {
      Tetris.show_previous_piece_picker_wheel_item()
    }
  })

  $(`#piece_picker_wheel_arrow_right`).click(function() {
    if (Tetris.piece_picker_active && !Tetris.game_paused) {
      Tetris.show_next_piece_picker_wheel_item()
    }
  })

  $(`#piece_picker_wheel_content`).click(function() {
    if (Tetris.piece_picker_active && !Tetris.game_paused) {
      Tetris.submit_piece_picker()
    }
  })
}

Tetris.setup_separators = function() {
  // The topbar and button rows are spaced with CSS now
  Tetris.horizontal_separator = Separator.factory({type:`horizontal`})
}

Tetris.show_menu = function() {
  Tetris.msg_menu.show()
}

Tetris.show_ghost = function() {
  if (!Tetris.game_started || !Tetris.has_live_piece()) {
    return false
  }

  Tetris.update_ghost_piece()
}

Tetris.hide_ghost = function() {
  if (!Tetris.game_started) {
    return false
  }

  $(`.piece_container.ghost`).remove()
}

// True if the current piece is still falling (not placed or removed)
Tetris.has_live_piece = function() {
  let el = Tetris.current_element

  if (!el || (el.length === 0)) {
    return false
  }

  return document.contains(el[0]) && !el.hasClass(`placed_main`)
}

Tetris.close_all_windows = function() {
  Tetris.msg_menu.close_all()
}

// Milliseconds to m:ss
Tetris.format_duration = function(ms) {
  let total = Math.max(0, Math.round(ms / 1000))
  let hours = Math.floor(total / 3600)
  let minutes = Math.floor((total % 3600) / 60)
  let seconds = (total % 60).toString().padStart(2, `0`)

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, `0`)}:${seconds}`
  }

  return `${minutes}:${seconds}`
}

// Short floating message over the board
Tetris.show_toast = function(text, type = `normal`) {
  let container = $(`#toasts`)

  if (container.length === 0) {
    return
  }

  let toast = $(`<div class='toast'></div>`)
  toast.addClass(`toast_${type}`)
  toast.text(text)

  // Keep the stack short
  container.children().slice(0, -3).remove()
  container.append(toast)

  setTimeout(function() {
    toast.remove()
  }, 1600)
}

Tetris.format_number = function(n) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, `,`)
}

Tetris.show_help = function() {
  Tetris.msg_help.show()
}

Tetris.set_seed_text = function() {
  $(`#seed_text`).text(Tetris.seed)
}

Tetris.play_sound = function(name) {
  if (name === `woosh`) {
    Tetris.woosh_count += 1

    if (Tetris.woosh_count < 5) {
      return
    }
  }

  if (Tetris.options.sound_effects) {
    let audio = $(`#sound_${name}`)[0]

    if (!audio) {
      return
    }

    try {
      audio.currentTime = 0
    }
    catch (err) {
      // Not seekable yet
    }

    Tetris.safe_play(audio)
  }

  if (name === `woosh`) {
    Tetris.woosh_count = 0
  }
}

Tetris.charge = function(type, num_cleared, callback) {
  Tetris[`${type}_charge`] += num_cleared

  let goal = Tetris.options[`${type}_goal`]
  let whole = Math.floor(Tetris[`${type}_charge`] / goal)

  if (whole >= 1) {
    if (Tetris[type] !== undefined) {
      Tetris[type] += whole
    }

    Tetris[`${type}_charge`] = Tetris[`${type}_charge`] % goal
    return callback(whole)
  }
}

Tetris.charge_level = function(num_cleared) {
  Tetris.charge(`level`, num_cleared, function(whole) {
    Tetris.set_level_text()
    Tetris.set_speed_text()
    Tetris.info(`Level Up: ${Tetris.level}`)
    Tetris.show_toast(`Level ${Tetris.level}`, `level`)

    if (Tetris.options.goal_type === `level`) {
      if (Tetris.level >= Tetris.options.goal) {
        Tetris.on_game_over(`Level Goal Met`)
      }
    }
  })
}

Tetris.charge_pow = function(num_cleared) {
  if (!Tetris.options.pow) {
    return false
  }

  Tetris.charge(`pow`, num_cleared, function(whole) {
    Tetris.pows_earned += whole
    Tetris.set_pow_text()
    Tetris.play_sound(`pow_loaded`)
    Tetris.info(`POW Earned x ${whole}`)
    Tetris.show_toast(`POW Ready`, `pow`)
  })
}

Tetris.charge_friend = function(num_cleared) {
  if (!Tetris.options.friends || Tetris.friend_active) {
    return false
  }

  Tetris.charge(`friend`, num_cleared, function(whole) {
    Tetris.select_random_friend()
    Tetris.play_sound(`friend`)
    Tetris.info(`Your Friend ${Tetris.current_friend.name} Appeared: ${Tetris.current_friend_power.description}`)
    Tetris.show_toast(`${Tetris.current_friend.name}: ${Tetris.current_friend_power.description}`, `friend`)
  })
}

Tetris.set_pow_text = function() {
  $(`#pow_text`).text(Tetris.pow)
  $(`#pow_stat`).toggleClass(`pow_ready`, Tetris.pow > 0)
}

Tetris.activate_pow = function() {
  if (!Tetris.piece_active || Tetris.game_paused || Tetris.pow_active || (Tetris.pow === 0) || Tetris.clearing_lines) {
    return false
  }

  Tetris.play_sound(`pow`)
  Tetris.pow -= 1
  Tetris.set_pow_text()
  Tetris.pow_active = true
  Tetris.pows_used += 1

  Tetris.current_element.find(`.piece_block`).each(function() {
    $(this).addClass(`pow_active`)
  })

  Tetris.update_ghost_piece()
}

Tetris.check_first_time = function() {
  let first_time = Tetris.get_local_storage(Tetris.ls_first_time)

  if (!first_time) {
    Tetris.save_local_storage(Tetris.ls_first_time, {visited:true})
    Tetris.on_first_time_help = true
    Tetris.show_help()
    return true
  }

  Tetris.on_first_time_help = false
  return false
}

Tetris.start_time_check_interval = function() {
  Tetris.time_check_interval = setInterval(function() {
    if (Tetris.game_paused) {
      return
    }

    if (Tetris.options.goal_type === `minutes`) {
      let time = Date.now() - Tetris.game_started_date - Tetris.time_paused
      let minutes = Tetris.round(time / 60 / 1000, 3)

      if (minutes >= Tetris.options.goal) {
        Tetris.on_game_over(`Minutes Goal Met`)
      }
    }
  }, 1000)
}

Tetris.stop_time_check_interval = function() {
  clearInterval(Tetris.time_check_interval)
}

Tetris.start_hide_intro_timeout = function() {
  Tetris.hide_intro_timeout = setTimeout(function() {
    Tetris.hide_intro()
  }, 5000)
}

Tetris.stop_hide_intro_timeout = function() {
  clearTimeout(Tetris.hide_intro_timeout)
}

Tetris.conditional_start_game = function() {
  if (Tetris.first_game_started) {
    Tetris.start_game()
  }
  else {
    Tetris.make_game_start()
  }
}

Tetris.start_visibility_listeners = function() {
  window.addEventListener(`blur`, function(event) {
    Tetris.stop_and_clear_move_interval()
    Tetris.pause_game()
  }, false)
}

Tetris.set_speed_text = function() {
  let delay = Tetris.get_descent_delay()
  let range = Tetris.initial_descent_delay - Tetris.options.min_descent_delay
  let percentage = 0

  if (range > 0) {
    percentage = Math.max(0, (Tetris.initial_descent_delay - delay) / (range / 100))
  }

  $(`#speed_text`).text(`${Tetris.round(percentage, 0)}%`)
}

Tetris.start_unload_events = function() {
  window.onbeforeunload = function(e) {
    if (Tetris.options.warn_before_closing && Tetris.game_started) {
      return `Are you sure?`
    }
  }
}

Tetris.reset_all = function() {
  if (confirm(`Reset Options, Controls, and Theme?`)) {
    Tetris.reset_options(true)
    Tetris.reset_controls(true)
    Tetris.reset_theme(true)
    Tetris.check_initial_options()
  }
}

Tetris.start_cursor_events = function() {
  window.onmousemove = function() {
    Tetris.show_mouse_cursor()

    if (!Tetris.modal_open) {
      Tetris.start_hide_mouse_cursor_timeout()
    }
  }
}

Tetris.show_mouse_cursor = function() {
  clearTimeout(Tetris.hide_cursor_timeout)
  $(`body`).removeClass(`no_cursor`)
}

Tetris.hide_mouse_cursor = function() {
  $(`body`).addClass(`no_cursor`)
}

Tetris.start_hide_mouse_cursor_timeout = function() {
  Tetris.hide_cursor_timeout = setTimeout(function() {
    Tetris.hide_mouse_cursor()
  }, 1000)
}

Tetris.select_random_friend = function() {
  let n = Tetris.get_random_int(
    {
      min: 0,
      max: Tetris.friends.length - 1,
      seed: Tetris.random_3,
    },
  )

  let friend = Tetris.friends[n]
  let image = $(`<img class='friend' src='img/friends/${friend.file_name}.jpg' title='${friend.name}'>`)
  $(`#friend_element`).html(image)
  $(`#friend_name`).text(friend.name)
  $(`#friend`).css(`visibility`, `visible`)
  Tetris.set_friend_power(friend)
  Tetris.friend_active = true
  Tetris.current_friend = friend
  Tetris.set_speed_text()
}

Tetris.set_friend_power = function(friend) {
  let power = Tetris.friend_powers[friend.power]

  Tetris.speed_multiplier = 1
  Tetris.score_multiplier = 1

  if (friend.power.startsWith(`speed`)) {
    let n = friend.power.match(/\d+/)[0]

    if (friend.power.endsWith(`_d`)) {
      Tetris.speed_multiplier = n
    }
    else {
      Tetris.speed_multiplier = 1 / n
    }
  }
  else if (friend.power.startsWith(`score`)) {
    let n = friend.power.match(/\d+/)[0]

    if (friend.power.endsWith(`_d`)) {
      Tetris.score_multiplier = 1 / n
    }
    else {
      Tetris.score_multiplier = n
    }
  }
  else if (friend.power === `free_pow`) {
    Tetris.pow += 1
    Tetris.pows_earned += 1
    Tetris.set_pow_text()
  }

  $(`#friend_info`).text(power.description)
  Tetris.current_friend_power = power
}

Tetris.remove_friend = function() {
  $(`#friend`).css(`visibility`, `hidden`)
  Tetris.speed_multiplier = 1
  Tetris.score_multiplier = 1
  Tetris.set_speed_text()
  Tetris.friend_active = false
}